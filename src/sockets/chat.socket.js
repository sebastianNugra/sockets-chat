import { prisma } from "../config/prisma.js";
import { getMemberIds } from "../services/conversation.service.js";
import { createMessage } from "../services/message.service.js";
import { verifyToken } from "../utils/jwt.js";

const userRoom = (userId) => `user:${userId}`;

// Emite message:new solo a las salas de los participantes de la conversación.
export async function broadcastMessage(io, message) {
  const memberIds = await getMemberIds(message.conversationId);
  if (memberIds.length === 0) return;
  io.to(memberIds.map(userRoom)).emit("message:new", message);
}

export function configureChatSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (typeof token !== "string" || !token) {
        return next(new Error("Token requerido"));
      }
      const { userId, exp } = verifyToken(token);
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
      });
      if (!user) return next(new Error("Usuario no encontrado"));
      socket.data.userId = userId;
      socket.data.exp = exp;
      next();
    } catch {
      next(new Error("Token inválido o expirado"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(userRoom(socket.data.userId));

    // Desconecta el socket cuando vence el JWT. setTimeout admite como máximo
    // ~24.8 días; con una expiración de 8 h no hay riesgo de desbordamiento.
    const msLeft = socket.data.exp * 1000 - Date.now();
    const timer = setTimeout(() => socket.disconnect(true), Math.max(msLeft, 0));
    socket.on("disconnect", () => clearTimeout(timer));

    socket.on("message:send", async (data, callback) => {
      const reply = typeof callback === "function" ? callback : () => {};
      try {
        // Comprobación explícita de vigencia por si el temporizador se retrasó.
        if (socket.data.exp * 1000 <= Date.now()) {
          socket.disconnect(true);
          return reply({ ok: false, error: "Sesión expirada" });
        }
        const message = await createMessage(socket.data.userId, data);
        // Primero se guarda; un fallo de emisión se maneja por separado.
        try {
          await broadcastMessage(io, message);
        } catch (error) {
          console.error("Falló la emisión", error);
        }
        reply({ ok: true, message });
      } catch (error) {
        if (error?.status === undefined) console.error(error);
        // Mensaje controlado, sin detalles de la base de datos.
        reply({ ok: false, error: "No se pudo enviar el mensaje" });
      }
    });
  });
}
