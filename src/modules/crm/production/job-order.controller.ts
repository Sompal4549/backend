import type { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import JobOrder from '../../../models/job-order.model';
import { ClientModel } from '../../../models/client.model';
import EstimateModel from '../../../models/estimate.model';

export const getJobOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { search, status, client, site, sort = '-createdAt', page = 1, limit = 50 } = req.query;
    const query: Record<string, any> = {};

    if (search && String(search).trim()) {
      const safeSearch = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { code: { $regex: safeSearch, $options: 'i' } },
        { jobOrderNo: { $regex: safeSearch, $options: 'i' } },
        { estimateNo: { $regex: safeSearch, $options: 'i' } },
        { projectName: { $regex: safeSearch, $options: 'i' } },
        { buyerName: { $regex: safeSearch, $options: 'i' } },
        { projectHead: { $regex: safeSearch, $options: 'i' } },
      ];
    }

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

    const total = await JobOrder.countDocuments(query);
    let q = JobOrder.find(query)
      .sort(String(sort))
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    if (mongoose.models.Client) q = q.populate('client', 'name contact phone email city');
    if (mongoose.models.Site) q = q.populate('site', 'name code location');
    if (mongoose.models.Estimate) q = q.populate('estimateId', 'code estimateNo status buyer items');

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
    console.error('getJobOrders error:', error);
    next(error);
  }
};

export const getJobOrderById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    let q = String(id).match(/^[0-9a-fA-F]{24}$/)
      ? JobOrder.findById(id)
      : JobOrder.findOne({ $or: [{ code: id }, { jobOrderNo: id }] });

    if (mongoose.models.Client) q = q.populate('client', 'name contact phone email city');
    if (mongoose.models.Site) q = q.populate('site', 'name code location');
    if (mongoose.models.Estimate) q = q.populate('estimateId', 'code estimateNo status buyer items');

    const order = await q;
    if (!order) {
      return res.status(404).json({ success: false, message: 'Job Order not found' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    console.error('getJobOrderById error:', error);
    next(error);
  }
};

export const createJobOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orderData = { ...req.body };

    if (orderData.estimateId) {
      if (!mongoose.isValidObjectId(orderData.estimateId)) {
        return res.status(400).json({ success: false, message: 'A valid Estimate reference is required.' });
      }
      const estimate = await EstimateModel.findOne({ _id: orderData.estimateId, isDeleted: { $ne: true } });
      if (!estimate) return res.status(404).json({ success: false, message: 'Source Estimate not found.' });
      if (estimate.status !== 'Accepted') {
        return res.status(409).json({ success: false, message: 'The Estimate must be accepted before creating a Job Order.' });
      }
      orderData.estimateNo = estimate.estimateNo;
      if (estimate.clientId) orderData.client = estimate.clientId;
    }

    if (orderData.client && String(orderData.client).match(/^[0-9a-fA-F]{24}$/)) {
      const clientDoc = await ClientModel.findById(orderData.client);
      if (clientDoc && !orderData.buyerName) orderData.buyerName = clientDoc.name;
    }

    const order = await JobOrder.create(orderData);
    res.status(201).json({ success: true, message: 'Job Order created successfully', data: order });
  } catch (error) {
    console.error('createJobOrder error:', error);
    next(error);
  }
};

export const updateJobOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    let order = await JobOrder.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Job Order not found' });
    }

    order = await JobOrder.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, message: 'Job Order updated successfully', data: order });
  } catch (error) {
    console.error('updateJobOrder error:', error);
    next(error);
  }
};

export const deleteJobOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const order = await JobOrder.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Job Order not found' });
    }

    await JobOrder.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: 'Job Order deleted successfully' });
  } catch (error) {
    console.error('deleteJobOrder error:', error);
    next(error);
  }
};

export const getNextJobOrderCode = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const year = new Date().getFullYear();
    const count = await JobOrder.countDocuments();
    const code = `JO-${year}-${String(count + 1).padStart(4, '0')}`;

    const shortYear = String(new Date().getFullYear()).slice(-2);
    const nextShortYear = String(Number(shortYear) + 1);
    const jobOrderNo = `DHIPL/JO/${shortYear}-${nextShortYear}/${String(count + 1).padStart(3, '0')}`;

    res.status(200).json({ success: true, data: { code, jobOrderNo } });
  } catch (error) {
    console.error('getNextJobOrderCode error:', error);
    next(error);
  }
};
