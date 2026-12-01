import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "./http-error.js";

export function createToken(userId) {
  return jwt.sign({}, env.JWT_SECRET, {
    algorithm: "HS256",
    subject: userId,
    expiresIn: "8h",
  });
}

// Devuelve { userId, exp } (exp en segundos UNIX) o lanza HttpError 401.
export function verifyToken(token) {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!payload.sub) throw new Error("sin sub");
    return { userId: payload.sub, exp: payload.exp };
  } catch {
    throw new HttpError(401, "Token inválido o expirado");
  }
}
