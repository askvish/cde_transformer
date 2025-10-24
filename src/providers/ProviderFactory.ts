import { ICDEProvider } from "./ICDEProvider";
import { CDESource } from "../interfaces/CommonSchema";
import { ProcoreProvider } from "./implementations/ProcoreProvider";
import { BIM360Provider } from "./implementations/BIM360Provider";
import { TrimbleProvider } from "./implementations/TrimbleProvider";
import { ViewpointProvider } from "./implementations/ViewpointProvider";
import { AconexProvider } from "./implementations/AconexProvider";

const providerCache = new Map<CDESource, ICDEProvider>();

export class ProviderFactory {
  private readonly ProviderMap: Record<
    CDESource,
    new (projectId: string, apiKey: string) => ICDEProvider
  > = {
    bim360: BIM360Provider,
    procore: ProcoreProvider,
    trimble: TrimbleProvider,
    viewpoint: ViewpointProvider,
    aconex: AconexProvider,
  };

  /**
   * Creates and returns an initialized ICDEProvider instance for the given source.
   * @param source The CDE source name (e.g., 'procore').
   * @param projectId The project identifier.
   * @param apiKey The API key/token for connection.
   * @returns An initialized provider instance.
   * @throws {Error} if the requested provider is not supported/implemented.
   */
  public getProvider(
    source: CDESource,
    projectId: string,
    apiKey: string
  ): ICDEProvider {
    const cachedProvider = providerCache.get(source);
    if (cachedProvider) {
      return cachedProvider;
    }

    const ProviderClass = this.ProviderMap[source];

    if (!ProviderClass) {
      throw new Error(`Unsupported CDE provider: ${source}`);
    }

    let provider: ICDEProvider = new ProviderClass(projectId, apiKey);

    providerCache.set(source, provider);
    return provider;
  }

  /**
   * Checks if a given string corresponds to a supported CDE source.
   */
  public isSupported(source: CDESource): boolean {
    return source in this.ProviderMap;
  }
}
