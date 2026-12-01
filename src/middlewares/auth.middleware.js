import { HttpError } from "../utils/http-error.js";
import { verifyToken } from "../utils/jwt.js";

export function requireAuth(req, _res, next) {
  const header = req.headers.authorization ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return next(new HttpError(401, "Se requiere Authorization: Bearer TOKEN"));
  }
  try {
    req.userId = verifyToken(token).userId;
    next();
  } catch (error) {
    next(error);
  }
}
