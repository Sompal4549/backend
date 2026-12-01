import { Router } from 'express';
import {
  getProductionOrders,
  getProductionOrderById,
  createProductionOrder,
  updateProductionOrder,
  deleteProductionOrder,
  getNextProductionOrderCode,
} from './production-order.controller';

export const crmProductionOrderRouter = Router();

crmProductionOrderRouter.route('/next-code').get(getNextProductionOrderCode);
crmProductionOrderRouter.route('/').get(getProductionOrders).post(createProductionOrder);
crmProductionOrderRouter.route('/:id').get(getProductionOrderById).put(updateProductionOrder).delete(deleteProductionOrder);

export default crmProductionOrderRouter;
