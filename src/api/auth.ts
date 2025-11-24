import { getUserByEmail } from "../db/queries/users.js";
import { checkPasswordHash, makeRefreshToken } from "../auth.js";
import { respondWithJSON } from "./json.js";
import { UserNotAuthenticatedError } from "./errors.js";
import type { Request, Response } from "express";
import type { UserResponse } from "./users.js";
import { config } from "../config.js";
import { makeJWT } from "../auth.js";
import { saveRefreshToken } from "../db/queries/refresh.js";
import {
  userForRefreshToken,
  revokeRefreshToken,
} from "../db/queries/refresh.js";
import { getBearerToken } from "../auth.js";

type LoginResponse = UserResponse & {
  token: string;
  refreshToken: string;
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

  const accessToken = makeJWT(
    user.id,
    config.jwt.tokenDuration,
    config.jwt.privateKey
  );

  const refreshToken = makeRefreshToken();
  const isSaved = saveRefreshToken(user.id, refreshToken);
  if (!isSaved) {
    throw new UserNotAuthenticatedError("Couldn't save refresh token");
  }

  respondWithJSON(res, 200, {
    id: user.id,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    isChirpyRed: user.isChirpyRed,
    token: accessToken,
    refreshToken: refreshToken,
  } satisfies LoginResponse);
}

export async function handlerRefresh(req: Request, res: Response) {
  let refreshToken = getBearerToken(req);

  const result = await userForRefreshToken(refreshToken);
  if (!result) {
    throw new UserNotAuthenticatedError("invalid refresh token");
  }

  const user = result.user;
  const accessToken = makeJWT(
    user.id,
    config.jwt.tokenDuration,
    config.jwt.privateKey
  );

  type response = {
    token: string;
  };

  respondWithJSON(res, 200, {
    token: accessToken,
  } satisfies response);
}

export async function handlerRevoke(req: Request, res: Response) {
  const refreshToken = getBearerToken(req);
  await revokeRefreshToken(refreshToken);
  res.status(204).send();
}
