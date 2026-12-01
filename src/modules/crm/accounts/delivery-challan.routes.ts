import { Router } from 'express';
import {
  getDeliveryChallans,
  getDeliveryChallanById,
  createDeliveryChallan,
  updateDeliveryChallan,
  deleteDeliveryChallan,
  getNextDeliveryChallanCode,
} from './delivery-challan.controller';

export const crmDeliveryChallanRouter = Router();

crmDeliveryChallanRouter.route('/next-code').get(getNextDeliveryChallanCode);
crmDeliveryChallanRouter.route('/').get(getDeliveryChallans).post(createDeliveryChallan);
crmDeliveryChallanRouter.route('/:id').get(getDeliveryChallanById).put(updateDeliveryChallan).delete(deleteDeliveryChallan);

export default crmDeliveryChallanRouter;
