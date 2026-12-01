import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/http-error.js";
import { publicUserSelect } from "../utils/public-user.js";
import { uuidSchema } from "../validators/schemas.js";

const conversationInclude = {
  members: { include: { user: { select: publicUserSelect } } },
  // Último mensaje: sirve para ordenar por actividad y mostrar una vista previa.
  messages: {
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 1,
    select: { id: true, content: true, senderId: true, createdAt: true },
  },
};

function format(conversation) {
  const { members, messages, ...rest } = conversation;
  return {
    ...rest,
    members: members.map((m) => m.user),
    lastMessage: messages?.[0] ?? null,
  };
}

export async function createConversation(userId, { title, memberIds }) {
  const ids = [...new Set([userId, ...memberIds])];
  if (ids.length < 2) {
    throw new HttpError(400, "Se necesitan al menos dos usuarios distintos");
  }
  const count = await prisma.user.count({ where: { id: { in: ids } } });
  if (count !== ids.length) throw new HttpError(400, "Algún participante no existe");

  const conversation = await prisma.conversation.create({
    data: {
      title: title ?? null,
      members: { create: ids.map((id) => ({ userId: id })) },
    },
    include: conversationInclude,
  });
  return format(conversation);
}

export async function listConversations(userId) {
  const conversations = await prisma.conversation.findMany({
    where: { members: { some: { userId } } },
    include: conversationInclude,
  });
  // Más reciente primero, según el último mensaje (o la creación si aún no tiene).
  const activity = (c) => (c.lastMessage?.createdAt ?? c.createdAt).getTime();
  return conversations.map(format).sort((a, b) => activity(b) - activity(a));
}

export async function requireMembership(userId, conversationId) {
  const parsed = uuidSchema.safeParse(conversationId);
  if (!parsed.success) throw new HttpError(400, "Identificador de conversación inválido");
  const member = await prisma.conversationMember.findUnique({
    where: { userId_conversationId: { userId, conversationId } },
  });
  if (!member) throw new HttpError(403, "No perteneces a esta conversación");
}

export async function getMemberIds(conversationId) {
  const members = await prisma.conversationMember.findMany({
    where: { conversationId },
    select: { userId: true },
  });
  return members.map((m) => m.userId);
}
