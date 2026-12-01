import { HttpError } from "../utils/http-error.js";

export function notFound(_req, _res, next) {
  next(new HttpError(404, "Ruta no encontrada"));
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ error: error.message });
  }
  // Errores de body-parser (JSON mal formado, cuerpo demasiado grande)
  if (error?.status >= 400 && error?.status < 500 && error?.type) {
    return res.status(400).json({ error: "Solicitud inválida" });
  }
  console.error(error);
  res.status(500).json({ error: "Error interno del servidor" });
}
