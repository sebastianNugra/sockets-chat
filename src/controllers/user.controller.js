import { listUsers } from "../services/user.service.js";

// GET /api/users            -> lista de usuarios disponibles
// GET /api/users?q=texto    -> búsqueda por nombre o correo (máx. 20 resultados)
export async function getUsers(req, res) {
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
  const users = q
    ? await listUsers(req.userId, { search: q, limit: 20 })
    : await listUsers(req.userId);
  res.json({ users });
}
