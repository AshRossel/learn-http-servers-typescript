import argon2 from "argon2";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import type { JwtPayload } from "jsonwebtoken";
import { UserNotAuthenticatedError, BadRequestError } from "./api/errors.js";
import { Request } from "express";

export async function hashPassword(password: string) {
  return await argon2.hash(password);
}

export async function checkPasswordHash(password: string, hash: string) {
  try {
    return await argon2.verify(hash, password);
  } catch (error) {
    return false;
  }
}

type payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;

export function makeJWT(userID: string, expiresIn: number, privateKey: string) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + expiresIn;
  const token = jwt.sign(
    {
      iss: "chirpy",
      sub: userID,
      iat: issuedAt,
      exp: expiresAt,
    } satisfies payload,
    privateKey,
    { algorithm: "ES256" }
  );

  return token;
}

export function validateJWT(tokenString: string, publicKey: string) {
  let decoded: payload;
  try {
    decoded = jwt.verify(tokenString, publicKey) as JwtPayload;
  } catch (e) {
    throw new UserNotAuthenticatedError("Invalid token");
  }

  if (decoded.iss !== "chirpy") {
    throw new UserNotAuthenticatedError("Invalid issuer");
  }

  if (!decoded.sub) {
    throw new UserNotAuthenticatedError("No user ID in token");
  }

  return decoded.sub;
}

export function getBearerToken(req: Request) {
  const authHeader = req.get("Authorization");
  if (!authHeader) {
    throw new UserNotAuthenticatedError("Malformed authorization header");
  }

  return extractBearerToken(authHeader);
}

export function extractBearerToken(header: string) {
  const splitAuth = header.split(" ");
  if (splitAuth.length < 2 || splitAuth[0] !== "Bearer") {
    throw new BadRequestError("Malformed authorization header");
  }
  return splitAuth[1];
}

export function makeRefreshToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function getAPIKey(req: Request) {
  const authHeader = req.get("Authorization");
  if (!authHeader) {
    throw new UserNotAuthenticatedError("Malformed authorization header");
  }

  return extractApiKey(authHeader);
}

export function extractApiKey(header: string) {
  const splitAuth = header.trim().split(" ");
  if (splitAuth.length < 2 || splitAuth[0] !== "ApiKey") {
    throw new BadRequestError("Malformed authorization header");
  }
  return splitAuth[1];
}
