import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/http-error.js";
import { publicUserSelect } from "../utils/public-user.js";
import { messageSchema, paginationSchema, parse } from "../validators/schemas.js";
import { requireMembership } from "./conversation.service.js";

const messageInclude = { sender: { select: publicUserSelect } };

export async function createMessage(senderId, data) {
  const { conversationId, content } = parse(messageSchema, data ?? {});
  await requireMembership(senderId, conversationId);
  return prisma.message.create({
    data: { content, senderId, conversationId },
    include: messageInclude,
  });
}

export async function listMessages(userId, conversationId, query = {}) {
  await requireMembership(userId, conversationId);
  const { limit, before } = parse(paginationSchema, query);

  let cursorWhere = {};
  if (before) {
    const cursor = await prisma.message.findFirst({
      where: { id: before, conversationId },
      select: { id: true, createdAt: true },
    });
    if (!cursor) throw new HttpError(400, "El cursor no pertenece a esta conversación");
    // Orden (createdAt, id) descendente: solo los anteriores al cursor.
    cursorWhere = {
      OR: [
        { createdAt: { lt: cursor.createdAt } },
        { createdAt: cursor.createdAt, id: { lt: cursor.id } },
      ],
    };
  }

  const rows = await prisma.message.findMany({
    where: { conversationId, ...cursorWhere },
    include: messageInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
  });

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  // El cursor es el mensaje más antiguo de la página devuelta.
  const nextCursor = hasMore ? page[page.length - 1].id : null;
  return { messages: page.reverse(), nextCursor };
}
