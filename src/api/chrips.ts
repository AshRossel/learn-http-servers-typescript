import type { Request, Response } from "express";
import { createChirp } from "../db/queries/chirps.js";
import { respondWithJSON } from "./json.js";
import { BadRequestError } from "./errors.js";
import { getChirps } from "../db/queries/chirps.js";

export async function handlerChirpsCreate(req: Request, res: Response) {
  interface Parameters {
    body: string;
    userId: string;
  }

  let params: Parameters = req.body;

  const cleanedBody = validateChirp(params.body);
  const chirp = await createChirp({ body: cleanedBody, userId: params.userId });

  respondWithJSON(res, 201, chirp);
}

function validateChirp(body: string) {
  const maxChirpLength = 140;
  if (body.length > maxChirpLength) {
    throw new BadRequestError(
      `Chirp is too long. Max length is ${maxChirpLength}`
    );
  }
  const badWords = ["kerfuffle", "sharbert", "fornax"];
  return getCleanedBody(body, badWords);
}

function getCleanedBody(body: string, badWords: string[]) {
  const words = body.split(" ");
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const loweredWord = word.toLowerCase();
    if (badWords.includes(loweredWord)) {
      words[i] = "****";
    }
  }
  const cleaned = words.join(" ");
  return cleaned;
}

export async function handlerChirpsRetrieve(_: Request, res: Response) {
  const chirps = await getChirps();
  respondWithJSON(res, 200, chirps);
}