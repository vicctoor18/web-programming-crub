import type { Request, Response } from 'express';
import * as items from '../services/itemService.js';

type IdParams = { id: string };

export async function list(_req: Request, res: Response) {
  res.json(await items.listItems(res.locals.userId, res.locals.query));
}

export async function getOne(req: Request<IdParams>, res: Response) {
  res.json(await items.getItem(res.locals.userId, req.params.id));
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await items.createItem(res.locals.userId, req.body));
}

export async function update(req: Request<IdParams>, res: Response) {
  res.json(await items.updateItem(res.locals.userId, req.params.id, req.body));
}

export async function remove(req: Request<IdParams>, res: Response) {
  await items.deleteItem(res.locals.userId, req.params.id);
  res.status(204).end();
}
