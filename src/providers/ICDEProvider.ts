import { IFileMetadata } from "../interfaces/CommonSchema";

/**
 * Defines the contract for all CDE Provider services.
 * Each provider is responsible for its own authentication,
 * pagination, rate-limiting, and data transformation.
 */
export interface ICDEProvider {
  readonly source: string;
  /**
   * Fetches and maps all relevant files for a given project.
   *
   * @param projectId The project ID as known by the target CDE.
   * @returns A Promise resolving to an array of files in the CommonFile schema.
   */
  fetchFiles(projectId: string): Promise<IFileMetadata[]>;
}
