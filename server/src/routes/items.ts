import { Router } from 'express';
import * as controller from '../controllers/itemController.js';
import { requireUser } from '../middleware/requireUser.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { createItemSchema, listItemsQuerySchema, updateItemSchema } from '../schemas/item.js';

export const itemsRouter = Router();

itemsRouter.use(requireUser);

itemsRouter.get('/', validateQuery(listItemsQuerySchema), controller.list);
itemsRouter.get('/:id', controller.getOne);
itemsRouter.post('/', validateBody(createItemSchema), controller.create);
// PUT replaces the editable fields (title required); PATCH updates only the ones sent.
itemsRouter.put('/:id', validateBody(createItemSchema), controller.update);
itemsRouter.patch('/:id', validateBody(updateItemSchema), controller.update);
itemsRouter.delete('/:id', controller.remove);
