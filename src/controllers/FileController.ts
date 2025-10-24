import { Request, Response } from "express";
import { FileAggregationService } from "../services/FileAggregationService";
import { ProviderFactory } from "../providers/ProviderFactory";
import { CDESource } from "../interfaces/CommonSchema";
import { config } from "../config/config";

export class FileController {
  private providerFactory = new ProviderFactory();
  private aggregationService = new FileAggregationService(this.providerFactory);

  public async getAggregatedFiles(
    req: Request,
    res: Response
  ): Promise<Response> {
    const providersQuery = req.query.providers;
    const projectId = String(req.query.project);

    if (!providersQuery || !projectId) {
      return res.status(400).json({
        error: "Missing required query parameters: providers and project.",
        details:
          "Must include `providers` (e.g., bim360,procore) and `project` (e.g., P-12345).",
      });
    }

    const requestedSources: CDESource[] = String(providersQuery)
      .split(",")
      .map((p) => p.trim().toLowerCase() as CDESource)
      .filter((p) => this.providerFactory.isSupported(p));

    if (requestedSources.length === 0) {
      return res.status(400).json({ error: "No valid providers specified." });
    }

    try {
      const apiKey = config.CDE_API_KEY;

      const providers = requestedSources.map((source) =>
        this.providerFactory.getProvider(source, projectId, apiKey)
      );

      // Fetch, map, aggregate, and sort
      const files = await this.aggregationService.getAggregatedFiles(
        requestedSources,
        projectId
      );

      return res.status(200).json({ status: "success", data: files });
    } catch (error) {
      console.error("Error during file aggregation:", error);
      return res.status(500).json({
        status: "fail",
        error: "Internal Server Error during data processing.",
      });
    }
  }
}
