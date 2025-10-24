import { ICDEProvider } from "../ICDEProvider";
import { IFileMetadata } from "../../interfaces/CommonSchema";

// This provider fulfill the interface contract but return empty data.
export class ViewpointProvider implements ICDEProvider {
  source = "viewpoint";

  async fetchFiles(projectId: string): Promise<IFileMetadata[]> {
    console.log(
      `[ViewpointProvider] Stubbed for project ${projectId}. Returning [].`
    );
    return Promise.resolve([]);
  }
}
