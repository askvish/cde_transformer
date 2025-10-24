import { ICDEProvider } from "../ICDEProvider";
import { IFileMetadata } from "../../interfaces/CommonSchema";

export class AconexProvider implements ICDEProvider {
  source = "aconex";

  async fetchFiles(projectId: string): Promise<IFileMetadata[]> {
    console.log(
      `[AconexProvider] Stubbed for project ${projectId}. Returning [].`
    );
    return Promise.resolve([]);
  }
}
