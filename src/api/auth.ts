import { getUserByEmail } from "../db/queries/users.js";
import { checkPasswordHash } from "../auth.js";
import { respondWithJSON } from "./json.js";
import { UserNotAuthenticatedError } from "./errors.js";
import type { Request, Response } from "express";
import type { UserResponse } from "./users.js";
import { config } from "../config.js";
import { makeJWT } from "../auth.js";

type LoginResponse = UserResponse & {
  token: string;
};


export async function handlerLogin(req: Request, res: Response) {
  type parameters = {
    email: string;
    password: string;
    expiresInSeconds?: number;
  };

  const params: parameters = req.body;

  const user = await getUserByEmail(params.email);

  if (!user) {
    throw new UserNotAuthenticatedError("Invalid email or password");
  }

  const validPassword = await checkPasswordHash(
    params.password,
    user.hashedPassword
  );

  if (!validPassword) {
    throw new UserNotAuthenticatedError("Invalid email or password");
  }

  let expiresIn = config.jwt.tokenDuration;
  if (params.expiresInSeconds && !(params.expiresInSeconds > config.jwt.tokenDuration)) {
    expiresIn = params.expiresInSeconds;
  }

  const accessToken = makeJWT(user.id, expiresIn, config.jwt.privateKey);

  respondWithJSON(res, 200, {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    token: accessToken,
  } satisfies LoginResponse);
}
