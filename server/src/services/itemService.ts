import type { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { CreateItemInput, ListItemsQuery, UpdateItemInput } from '../schemas/item.js';
import { HttpError } from '../utils/httpError.js';

const include = { category: { select: { id: true, name: true, color: true } } };

export async function listItems(userId: string, q: ListItemsQuery) {
  const where: Prisma.TaskWhereInput = {
    userId,
    ...(q.status && { status: q.status }),
    ...(q.categoryId && { categoryId: q.categoryId }),
    ...(q.search && { title: { contains: q.search, mode: 'insensitive' } }),
  };

  const [data, total] = await prisma.$transaction([
    prisma.task.findMany({
      where,
      include,
      // Secondary key keeps the order stable between pages.
      orderBy: [{ [q.sortBy]: q.order }, { id: 'asc' }],
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    }),
    prisma.task.count({ where }),
  ]);

  return {
    data,
    page: q.page,
    pageSize: q.pageSize,
    total,
    totalPages: Math.ceil(total / q.pageSize),
  };
}

/** 404 if the item does not exist, 403 if it belongs to another user. */
export async function getItem(userId: string, id: string) {
  const item = await prisma.task.findUnique({ where: { id }, include });
  if (!item) throw new HttpError(404, 'Item not found');
  if (item.userId !== userId) throw new HttpError(403, 'Forbidden');
  return item;
}

/** A task can only be linked to one of the user's own categories. */
async function assertOwnCategory(userId: string, categoryId: string | null | undefined) {
  if (!categoryId) return;
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw new HttpError(400, 'Invalid categoryId');
}

export async function createItem(userId: string, input: CreateItemInput) {
  await assertOwnCategory(userId, input.categoryId);
  return prisma.task.create({ data: { ...input, userId }, include });
}

export async function updateItem(userId: string, id: string, input: UpdateItemInput) {
  await getItem(userId, id);
  await assertOwnCategory(userId, input.categoryId);
  return prisma.task.update({ where: { id }, data: input, include });
}

export async function deleteItem(userId: string, id: string) {
  await getItem(userId, id);
  await prisma.task.delete({ where: { id } });
}
