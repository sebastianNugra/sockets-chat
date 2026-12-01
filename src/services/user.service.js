import { prisma } from "../config/prisma.js";
import { publicUserSelect } from "../utils/public-user.js";

export function listUsers(currentUserId, limit = 50) {
  return prisma.user.findMany({
    where: { id: { not: currentUserId } },
    select: publicUserSelect,
    orderBy: { name: "asc" },
    take: limit,
  });
}

export function findUserById(id) {
  return prisma.user.findUnique({ where: { id }, select: publicUserSelect });
}
