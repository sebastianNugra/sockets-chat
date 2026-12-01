import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/http-error.js";
import { createToken } from "../utils/jwt.js";
import { publicUserSelect } from "../utils/public-user.js";

// Hash ficticio para igualar el tiempo de respuesta cuando el correo no existe.
const DUMMY_HASH = bcrypt.hashSync("dummy-password", 10);

export async function registerUser({ name, email, password }) {
  const hash = await bcrypt.hash(password, 10);
  try {
    const user = await prisma.user.create({
      data: { name, email, password: hash },
      select: publicUserSelect,
    });
    return { user, token: createToken(user.id) };
  } catch (error) {
    if (error?.code === "P2002") throw new HttpError(409, "El correo ya está registrado");
    throw error;
  }
}

export async function loginUser({ email, password }) {
  const found = await prisma.user.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, found?.password ?? DUMMY_HASH);
  if (!found || !valid) throw new HttpError(401, "Credenciales inválidas");
  const user = { id: found.id, name: found.name, email: found.email };
  return { user, token: createToken(user.id) };
}
