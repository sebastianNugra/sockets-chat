import { prisma } from "../config/prisma.js";
import { publicUserSelect } from "../utils/public-user.js";

// Sin `search` devuelve los usuarios disponibles (excluye al autenticado).
// Con `search` filtra por nombre o correo (sin distinguir mayúsculas).
export function listUsers(currentUserId, { search, limit = 50 } = {}) {
  const where = { id: { not: currentUserId } };
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }
  return prisma.user.findMany({
    where,
    select: publicUserSelect,
    orderBy: { name: "asc" },
    take: limit,
  });
}

export function findUserById(id) {
  return prisma.user.findUnique({ where: { id }, select: publicUserSelect });
}
