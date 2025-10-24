import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { fileApiRouter } from "./routes/FileApiRouter";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./docs/swagger";
import dotenv from "dotenv";
import corsOptions from "./config/corsConfig";
dotenv.config();

const app = express();

const PORT = Number(process.env.PORT ?? 3000);

app.use(express.json());

app.use(cors(corsOptions));

app.use("/v1", fileApiRouter);

app.listen(PORT, () => {
  console.log(`cde-transformer listening on http://localhost:${PORT}`);
});

app.get("/", (req: Request, res: Response) =>
  res.status(200).send({ status: "cde-transformer", time: new Date() })
);

app.get("/health", (req, res) =>
  res
    .status(200)
    .send({ name: "cde-transformer", status: "OK", time: new Date() })
);

app.get("/openapi.json", (_req, res) => {
  res.json(swaggerDocument);
});

app.use(
  "/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, { explorer: true })
);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal Server Error" });
});

export default app;
