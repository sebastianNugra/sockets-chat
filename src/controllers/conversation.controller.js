import {
  createConversation,
  listConversations,
} from "../services/conversation.service.js";
import { createMessage, listMessages } from "../services/message.service.js";
import { broadcastMessage } from "../sockets/chat.socket.js";
import { createConversationSchema, parse } from "../validators/schemas.js";

export async function create(req, res) {
  const data = parse(createConversationSchema, req.body ?? {});
  const conversation = await createConversation(req.userId, data);
  res.status(201).json({ conversation });
}

export async function list(req, res) {
  res.json({ conversations: await listConversations(req.userId) });
}

export async function getMessages(req, res) {
  res.json(await listMessages(req.userId, req.params.id, req.query));
}

export async function postMessage(req, res) {
  const message = await createMessage(req.userId, {
    conversationId: req.params.id,
    content: req.body?.content,
  });
  // El mensaje ya está guardado: un fallo de emisión no debe anular la respuesta.
  try {
    await broadcastMessage(req.app.get("io"), message);
  } catch (error) {
    console.error("Falló la emisión", error);
  }
  res.status(201).json({ message });
}
