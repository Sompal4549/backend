import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import ProductionOrder from '../../../models/production-order.model';
import { ClientModel } from '../../../models/client.model';
import JobOrder from '../../../models/job-order.model';

export const getProductionOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { search, brandName, status, client, site, sort = '-createdAt', page = 1, limit = 50 } = req.query;
    const query: Record<string, any> = {};

    if (search && String(search).trim()) {
      const safeSearch = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { code: { $regex: safeSearch, $options: 'i' } },
        { prodOrdNo: { $regex: safeSearch, $options: 'i' } },
        { jobOrderNo: { $regex: safeSearch, $options: 'i' } },
        { projectName: { $regex: safeSearch, $options: 'i' } },
        { buyerName: { $regex: safeSearch, $options: 'i' } },
        { brandName: { $regex: safeSearch, $options: 'i' } },
        { projectHead: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    if (brandName && brandName !== 'All') query.brandName = brandName;
    if (status && status !== 'All') query.status = status;

    if (client) {
      if (String(client).match(/^[0-9a-fA-F]{24}$/)) {
        query.client = client;
      } else {
        const safeClient = String(client).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        query.buyerName = { $regex: safeClient, $options: 'i' };
      }
    }

    if (site) {
      if (String(site).match(/^[0-9a-fA-F]{24}$/)) {
        query.site = site;
      } else {
        const safeSite = String(site).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        query.projectName = { $regex: safeSite, $options: 'i' };
      }
    }

    const total = await ProductionOrder.countDocuments(query);
    let q = ProductionOrder.find(query)
      .sort(String(sort))
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    if (mongoose.models.Client) q = q.populate('client', 'name contact phone email city');
    if (mongoose.models.Site) q = q.populate('site', 'name code location');
    if (mongoose.models.JobOrder) q = q.populate('jobOrderId', 'code jobOrderNo estimateNo estimateId status items');

    const orders = await q;

    res.status(200).json({
      success: true,
      count: orders.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)) || 1,
      data: orders,
    });
  } catch (error) {
    console.error('getProductionOrders error:', error);
    next(error);
  }
};

export const getProductionOrderById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    let q = String(id).match(/^[0-9a-fA-F]{24}$/)
      ? ProductionOrder.findById(id)
      : ProductionOrder.findOne({ $or: [{ code: id }, { prodOrdNo: id }] });

    if (mongoose.models.Client) q = q.populate('client', 'name contact phone email city');
    if (mongoose.models.Site) q = q.populate('site', 'name code location');
    if (mongoose.models.JobOrder) q = q.populate('jobOrderId', 'code jobOrderNo estimateNo estimateId status items');

    const order = await q;
    if (!order) {
      return res.status(404).json({ success: false, message: 'Production Order not found' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    console.error('getProductionOrderById error:', error);
    next(error);
  }
};

export const createProductionOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderData = { ...req.body };

    if (orderData.jobOrderId) {
      if (!mongoose.isValidObjectId(orderData.jobOrderId)) {
        return res.status(400).json({ success: false, message: 'A valid Job Order reference is required.' });
      }
      const jobOrder = await JobOrder.findById(orderData.jobOrderId);
      if (!jobOrder) return res.status(404).json({ success: false, message: 'Source Job Order not found.' });
      if (jobOrder.status !== 'Approved') {
        return res.status(409).json({ success: false, message: 'The Job Order must be approved before creating a Production Order.' });
      }
      orderData.jobOrderNo = jobOrder.jobOrderNo;
      orderData.estimateId = jobOrder.estimateId;
      orderData.estimateNo = jobOrder.estimateNo;
      orderData.client = jobOrder.client;
      orderData.site = jobOrder.site;
    }

    if (orderData.client && String(orderData.client).match(/^[0-9a-fA-F]{24}$/)) {
      const clientDoc = await ClientModel.findById(orderData.client);
      if (clientDoc && !orderData.buyerName) orderData.buyerName = clientDoc.name;
    }

    const order = await ProductionOrder.create(orderData);
    res.status(201).json({ success: true, message: 'Production Order created successfully', data: order });
  } catch (error) {
    console.error('createProductionOrder error:', error);
    next(error);
  }
};

export const updateProductionOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    let order = await ProductionOrder.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Production Order not found' });
    }

    order = await ProductionOrder.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, message: 'Production Order updated successfully', data: order });
  } catch (error) {
    console.error('updateProductionOrder error:', error);
    next(error);
  }
};

export const deleteProductionOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const order = await ProductionOrder.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Production Order not found' });
    }

    await ProductionOrder.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: 'Production Order deleted successfully' });
  } catch (error) {
    console.error('deleteProductionOrder error:', error);
    next(error);
  }
};

export const getNextProductionOrderCode = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const year = new Date().getFullYear();
    const count = await ProductionOrder.countDocuments();
    const code = `PO-${year}-${String(count + 1).padStart(4, '0')}`;

    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1);
    const prodOrdNo = `PROD/${shortYear}-${nextShortYear}/${count + 101}`;

    res.status(200).json({ success: true, data: { code, prodOrdNo } });
  } catch (error) {
    console.error('getNextProductionOrderCode error:', error);
    next(error);
  }
};
