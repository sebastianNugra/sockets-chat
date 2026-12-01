import { loginUser, registerUser } from "../services/auth.service.js";
import { loginSchema, parse, registerSchema } from "../validators/schemas.js";

export async function register(req, res) {
  const result = await registerUser(parse(registerSchema, req.body ?? {}));
  res.status(201).json(result);
}

export async function login(req, res) {
  const result = await loginUser(parse(loginSchema, req.body ?? {}));
  res.status(200).json(result);
}
