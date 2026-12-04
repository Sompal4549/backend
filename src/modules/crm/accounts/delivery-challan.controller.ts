import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import DeliveryChallan from '../../../models/delivery-challan.model';
import { ClientModel } from '../../../models/client.model';
import { validateBillingPartyTaxIds } from '../../../utils/gst-validator';
import ProductionOrder from '../../../models/production-order.model';

export const getDeliveryChallans = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { search, status, client, site, sort = '-createdAt', page = 1, limit = 50 } = req.query;
    const query: Record<string, any> = {};

    if (search && String(search).trim()) {
      const safeSearch = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { challanNo: { $regex: safeSearch, $options: 'i' } },
        { code: { $regex: safeSearch, $options: 'i' } },
        { poNo: { $regex: safeSearch, $options: 'i' } },
        { vehicleNo: { $regex: safeSearch, $options: 'i' } },
        { 'buyer.name': { $regex: safeSearch, $options: 'i' } },
      ];
    }

    if (status && status !== 'All') query.status = status;

    if (client) {
      if (String(client).match(/^[0-9a-fA-F]{24}$/)) {
        query.client = client;
      } else {
        const safeClient = String(client).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        query['buyer.name'] = { $regex: safeClient, $options: 'i' };
      }
    }

    if (site && String(site).match(/^[0-9a-fA-F]{24}$/)) {
      query.site = site;
    }

    const total = await DeliveryChallan.countDocuments(query);
    let q = DeliveryChallan.find(query)
      .sort(String(sort))
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    if (mongoose.models.Client) q = q.populate('client', 'name contact phone email city');
    if (mongoose.models.Site) q = q.populate('site', 'name code location');

    const challans = await q;

    res.status(200).json({
      success: true,
      count: challans.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)) || 1,
      data: challans,
    });
  } catch (error) {
    console.error('getDeliveryChallans error:', error);
    next(error);
  }
};

export const getDeliveryChallanById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    let q = String(id).match(/^[0-9a-fA-F]{24}$/)
      ? DeliveryChallan.findById(id)
      : DeliveryChallan.findOne({ $or: [{ code: id }, { challanNo: id }] });

    if (mongoose.models.Client) q = q.populate('client', 'name contact phone email city');
    if (mongoose.models.Site) q = q.populate('site', 'name code location');

    const challan = await q;
    if (!challan) {
      return res.status(404).json({ success: false, message: 'Delivery Challan not found' });
    }

    res.status(200).json({ success: true, data: challan });
  } catch (error) {
    console.error('getDeliveryChallanById error:', error);
    next(error);
  }
};

export const createDeliveryChallan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const challanData = { ...req.body };
    if (challanData.productionOrderId) {
      if (!mongoose.isValidObjectId(challanData.productionOrderId)) {
        return res.status(400).json({ success: false, message: 'A valid Production Order reference is required.' });
      }
      const productionOrder = await ProductionOrder.findById(challanData.productionOrderId);
      if (!productionOrder) return res.status(404).json({ success: false, message: 'Source Production Order not found.' });
      if (!['Ready for Dispatch', 'Dispatched'].includes(productionOrder.status)) {
        return res.status(409).json({ success: false, message: 'Production Order must be ready for dispatch before creating a Delivery Challan.' });
      }
      challanData.poNo = productionOrder.prodOrdNo;
      challanData.jobOrderId = productionOrder.jobOrderId;
      challanData.estimateId = productionOrder.estimateId;
      challanData.client = productionOrder.client;
      challanData.site = productionOrder.site;
    }
    const taxIdError = validateBillingPartyTaxIds(challanData, { allowBuyerPan: true });
    if (taxIdError) {
      return res.status(400).json({ success: false, message: taxIdError });
    }

    if (challanData.client && String(challanData.client).match(/^[0-9a-fA-F]{24}$/)) {
      const clientDoc = await ClientModel.findById(challanData.client);
      if (clientDoc && !challanData.buyer?.name) {
        if (!challanData.buyer) challanData.buyer = {};
        challanData.buyer.name = clientDoc.name;
      }
    }

    const challan = await DeliveryChallan.create(challanData);
    res.status(201).json({ success: true, message: 'Delivery Challan created successfully', data: challan });
  } catch (error) {
    console.error('createDeliveryChallan error:', error);
    next(error);
  }
};

export const updateDeliveryChallan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const taxIdError = validateBillingPartyTaxIds(req.body, { allowBuyerPan: true });
    if (taxIdError) {
      return res.status(400).json({ success: false, message: taxIdError });
    }
    let challan = await DeliveryChallan.findById(id);
    if (!challan) {
      return res.status(404).json({ success: false, message: 'Delivery Challan not found' });
    }

    challan = await DeliveryChallan.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, message: 'Delivery Challan updated successfully', data: challan });
  } catch (error) {
    console.error('updateDeliveryChallan error:', error);
    next(error);
  }
};

export const deleteDeliveryChallan = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const challan = await DeliveryChallan.findById(id);
    if (!challan) {
      return res.status(404).json({ success: false, message: 'Delivery Challan not found' });
    }

    await DeliveryChallan.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: 'Delivery Challan deleted successfully' });
  } catch (error) {
    console.error('deleteDeliveryChallan error:', error);
    next(error);
  }
};

export const getNextDeliveryChallanCode = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const year = new Date().getFullYear();
    const count = await DeliveryChallan.countDocuments();
    const code = `DC-${year}-${String(count + 1).padStart(4, '0')}`;

    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1);
    const challanNo = `DHIPL/DC/${shortYear}-${nextShortYear}/${String(count + 1).padStart(3, '0')}`;

    res.status(200).json({ success: true, data: { code, challanNo } });
  } catch (error) {
    console.error('getNextDeliveryChallanCode error:', error);
    next(error);
  }
};
