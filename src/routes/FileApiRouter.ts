import { Router } from "express";
import { FileController } from "../controllers/FileController";

const router = Router();
const fileController = new FileController();

router.get("/files", fileController.getAggregatedFiles.bind(fileController));

export { router as fileApiRouter };
