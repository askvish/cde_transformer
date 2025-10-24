import { performance } from "perf_hooks";
import { FileAggregationService } from "../src/services/FileAggregationService";
import { ProviderFactory } from "../src/providers/ProviderFactory";
import { ICDEProvider } from "../src/providers/ICDEProvider";
import { CDESource, IFileMetadata } from "../src/interfaces/CommonSchema";

/**
 * Creates a mock CDE provider that generates a large
 * number of file records instantly.
 */
class MockPerformanceProvider implements ICDEProvider {
  source: CDESource = "procore";
  constructor(private numFiles: number, private sourceName: CDESource) {}

  async fetchFiles(projectId: string): Promise<IFileMetadata[]> {
    const files: IFileMetadata[] = [];
    for (let i = 0; i < this.numFiles; i++) {
      const date = new Date(
        Date.now() - Math.random() * 1000000000
      ).toISOString();
      files.push({
        source: this.sourceName,
        projectId: projectId,
        fileId: `${this.sourceName}-${i}`,
        name: `File-${i}-${Math.random()}.pdf`, // Unique name
        version: "v1",
        size: 1000 * i,
        downloadUrl: "https://...",
        updatedAt: date,
      });
    }
    return files;
  }
}

/**
 * Mocks the ProviderFactory to return our performance providers.
 */
class MockPerfFactory extends ProviderFactory {
  getProvider(source: CDESource): ICDEProvider {
    if (source === "bim360") {
      return new MockPerformanceProvider(250, "bim360"); // 250 files
    }
    // 'procore'
    return new MockPerformanceProvider(250, "procore"); // 250 files
  }
}

async function runPerfTest() {
  console.log("--- Performance Test Started ---");
  const totalItems = 500;
  const targetTime = 200; // 200 ms

  const factory = new MockPerfFactory();
  const service = new FileAggregationService(factory);

  console.log(`Aggregating ${totalItems} items...`);

  const start = performance.now();
  const result = await (service as any).aggregateFiles(
    ["bim360", "procore"],
    "perf-project"
  );
  const end = performance.now();

  const duration = end - start;

  console.log("--- Performance Test Finished ---");
  console.log(`Total items processed: ${result.length}`);
  console.log(`Time taken: ${duration.toFixed(2)} ms`);

  if (duration < targetTime) {
    console.log(`✅ SUCCESS: Aggregation finished under ${targetTime} ms.`);
  } else {
    console.error(`❌ FAILURE: Aggregation took ${duration.toFixed(2)} ms.`);
    process.exit(1);
  }
}

runPerfTest().catch(console.error);
