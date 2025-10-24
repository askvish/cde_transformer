import { ICDEProvider } from "./ICDEProvider";
import { IFileMetadata, CDESource } from "../interfaces/CommonSchema";

export abstract class BaseCDEProvider implements ICDEProvider {
  constructor(
    public source: CDESource,
    public projectId: string,
    public apiKey: string
  ) {}

  public abstract fetchFiles(): Promise<IFileMetadata[]>;

  /**
   * Stubbed implementation for fetching raw data.
   * In a real service, this would contain the HTTP client logic (e.g., Axios).
   * @param providerName The name of the provider to fetch stub data for.
   */
  protected async fetchRawDataStub(providerName: string): Promise<any> {
    // Simulates network latency
    await new Promise((resolve) =>
      setTimeout(resolve, Math.random() * 50 + 50)
    );
    // Replace with actual data import or a stub utility function
    if (providerName === "procore") {
      return [
        {
          id: 4567,
          project_id: 12345,
          file_name: "Architectural_Drawing_V1.pdf",
          latest_version: {
            version: 1,
            file_size: 987654,
            download_url: `https://procore.com/dl/4567_v1`,
            updated_at: "2025-07-03T10:00:00Z",
          },
        },
        {
          id: 4589,
          project_id: 12345,
          file_name: "Circle_Drawing_V1.pdf",
          latest_version: {
            version: 1,
            file_size: 987654,
            download_url: `https://procore.com/dl/4589_v1`,
            updated_at: "2025-27-04T10:10:00Z",
          },
        },
      ];
    } else if (providerName === "bim360") {
      return [
        {
          data: {
            id: "doc-xyz-789",
            attributes: {
              displayName: "Structural_Plan_A.dwg",
              versionNumber: 3,
              lastModifiedTime: "2025-07-04T16:20:00Z",
              extension: { dataDetails: { size: 1234567 } },
            },
          },
          related: { links: { download: `https://bim360.com/dl/xyz-789` } },
        },
      ];
    }
    return [];
  }
}
