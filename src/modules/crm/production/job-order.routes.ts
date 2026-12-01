import { Router } from 'express';
import {
  getJobOrders,
  getJobOrderById,
  createJobOrder,
  updateJobOrder,
  deleteJobOrder,
  getNextJobOrderCode,
} from './job-order.controller';

export const crmJobOrderRouter = Router();

crmJobOrderRouter.route('/next-code').get(getNextJobOrderCode);
crmJobOrderRouter.route('/').get(getJobOrders).post(createJobOrder);
crmJobOrderRouter.route('/:id').get(getJobOrderById).put(updateJobOrder).delete(deleteJobOrder);

export default crmJobOrderRouter;
