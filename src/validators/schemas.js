import { z } from "zod";
import { HttpError } from "../utils/http-error.js";

const email = z.string().trim().toLowerCase().pipe(z.email("Correo inválido"));
const password = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .refine((v) => Buffer.byteLength(v, "utf8") <= 72, "La contraseña supera 72 bytes");

export const uuidSchema = z.uuid("Identificador inválido");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nombre muy corto").max(100, "Nombre muy largo"),
  email,
  password,
});

export const loginSchema = z.object({
  email,
  // En el login solo se compara con el hash; no se aplican reglas de longitud.
  password: z.string().min(1, "Contraseña requerida"),
});

export const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(100).optional(),
  memberIds: z.array(uuidSchema).min(1, "Indica al menos un participante").max(50),
});

export const messageSchema = z.object({
  conversationId: uuidSchema,
  content: z
    .string()
    .trim()
    .min(1, "El mensaje no puede estar vacío")
    .max(4000, "El mensaje supera 4000 caracteres"),
});

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  before: uuidSchema.optional(),
});

// Valida con Zod y convierte el error en HttpError 400.
export function parse(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new HttpError(400, result.error.issues[0]?.message ?? "Datos inválidos");
  }
  return result.data;
}
