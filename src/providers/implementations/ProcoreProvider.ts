import { BaseCDEProvider } from "../BaseCDEProvider";
import { IFileMetadata, ProcoreFile } from "../../interfaces/CommonSchema";

export class ProcoreProvider extends BaseCDEProvider {
  constructor(projectId: string, apiKey: string) {
    super("procore", projectId, apiKey);
  }

  public async fetchFiles(): Promise<IFileMetadata[]> {
    // 1. Fetch raw data (Real: use Axios/fetch with apiKey to call Procore API)
    const rawFiles: ProcoreFile[] = await this.fetchRawDataStub("procore");

    // 2. Map native fields to common schema
    const unifiedFiles: IFileMetadata[] = rawFiles.map((file) => ({
      source: this.source,
      projectId: String(file.project_id),
      fileId: String(file.id),
      name: file.file_name,
      version: String(file.latest_version.version),
      size: file.latest_version.file_size,
      downloadUrl: file.latest_version.download_url,
      updatedAt: file.latest_version.updated_at,
    }));

    return unifiedFiles;
  }
}
