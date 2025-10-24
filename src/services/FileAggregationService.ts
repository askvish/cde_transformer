import { IFileMetadata, CDESource } from "../interfaces/CommonSchema";
import { ProviderFactory } from "../providers/ProviderFactory";

export class FileAggregationService {
  constructor(private providerFactory: ProviderFactory) {}

  /**
   * Aggregates files from multiple CDE sources.
   * @param sources Array of CDE sources to query.
   * @param projectId The single project ID to pass to all providers.
   * @returns A de-duplicated and sorted list of files.
   */
  async getAggregatedFiles(
    sources: CDESource[],
    projectId: string
  ): Promise<IFileMetadata[]> {
    // 1. Get provider instances from the factory
    const providerPromises = sources.map((source) =>
      this.providerFactory.getProvider(source, projectId, "API_KEY")
    );

    const providerInstances = await Promise.all(providerPromises);

    // 2. Fetch all files concurrently
    const settledResults = await Promise.allSettled(
      providerInstances.map((provider) => provider.fetchFiles(projectId))
    );

    // 3. Flatten results and log failures
    const allFiles: IFileMetadata[] = settledResults.flatMap((result) => {
      if (result.status === "fulfilled") {
        return result.value;
      } else {
        console.error(`[AggregationService] Provider failed:`, result.reason);
        return [];
      }
    });

    // 4. De-duplicate and keep the newest
    const uniqueFiles = this.resolveDuplicates(allFiles);

    // 5. Sort by updatedAt (descending)
    return this.sortFiles(uniqueFiles);
  }

  /**
   * Resolves duplicates based on a composite key (projectId:name).
   * Keeps only the file with the most recent `updatedAt` timestamp.
   */
  private resolveDuplicates(files: IFileMetadata[]): IFileMetadata[] {
    const fileMap = new Map<string, IFileMetadata>();

    for (const file of files) {
      const key = `${file.projectId}:${file.name}`;
      const existing = fileMap.get(key);

      if (!existing) {
        fileMap.set(key, file);
      } else {
        // Compare dates to keep the newer version
        const existingDate = new Date(existing.updatedAt).getTime();
        const newDate = new Date(file.updatedAt).getTime();
        if (newDate > existingDate) {
          fileMap.set(key, file);
        }
      }
    }
    return Array.from(fileMap.values());
  }

  /**
   * Sorts files by `updatedAt` in descending order (newest first).
   */
  private sortFiles(files: IFileMetadata[]): IFileMetadata[] {
    return files.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }
}
