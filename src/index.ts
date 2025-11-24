import express from "express";
import { handlerReadiness } from "./api/readiness.js";
import {
  middlewareLogResponse,
  middlewareMetricsInc,
} from "./api/middleware.js";
import { handlerMetrics } from "./api/metrics.js";
import { handlerReset } from "./api/reset.js";
import {
  handlerChirpsCreate,
  handlerChirpsDelete,
  handlerChirpsGet,
  handlerChirpsRetrieve,
} from "./api/chrips.js";
import { errorMiddleWare } from "./api/middleware.js";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { config } from "./config.js";
import postgres from "postgres";
import { handlerUsersCreate, handlerUsersUpdate } from "./api/users.js";
import { handlerLogin, handlerRefresh, handlerRevoke } from "./api/auth.js";
import { handlerWebhook } from "./api/webhooks.js";

const migrationClient = postgres(config.db.url, { max: 1 });
await migrate(drizzle(migrationClient), config.db.migrationConfig);

const app = express();

app.use(middlewareLogResponse);
app.use(express.json());
app.use("/app", middlewareMetricsInc, express.static("./src/app"));

app.get("/healthz", handlerReadiness);
app.get("/admin/metrics", handlerMetrics);
app.post("/admin/reset", handlerReset);

app.post("/api/users", handlerUsersCreate);
app.put("/api/users", handlerUsersUpdate)

app.get("/api/chirps", handlerChirpsRetrieve);
app.get("/api/chirps/:chirpId", handlerChirpsGet);
app.post("/api/chirps", handlerChirpsCreate);

app.post("/api/login", handlerLogin);

app.post("/api/refresh", handlerRefresh);

app.post("/api/revoke", handlerRevoke);

app.delete("/api/chirps/:chirpId", handlerChirpsDelete);

app.post("/api/polka/webhooks", handlerWebhook);

app.use(errorMiddleWare);

app.listen(config.api.port, () => {
  console.log(`Server is running at http://localhost:${config.api.port}`);
});
