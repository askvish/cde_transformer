import { ICDEProvider } from "../ICDEProvider";
import { IFileMetadata } from "../../interfaces/CommonSchema";

// This provider fulfill the interface contract but return empty data.
export class TrimbleProvider implements ICDEProvider {
  source = "trimble";

  async fetchFiles(projectId: string): Promise<IFileMetadata[]> {
    console.log(
      `[TrimbleProvider] Stubbed for project ${projectId}. Returning [].`
    );
    return Promise.resolve([]);
  }
}
