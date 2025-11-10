import type { Request, Response } from "express";
import { config } from "../config.js";

export async function handlerMetrics(req: Request, res: Response) {
  res.send(`Hits: ${config.fileServerHits}`);
}
