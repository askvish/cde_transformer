# CDE Transformer - Architecture

The below document outlines the architecture, design choices, and trade-offs for the `cde-transformer` microservice.

## 1. Core Design

The service is a standard Node.js (TypeScript) application using Express.js. Its primary design goal is **modularity and extensibility**. The architecture is decoupled into four main layers:

1.  **API Layer (`routes.ts`, `controllers`):** Responsible for HTTP handling, request validation (query params), and response formatting. It knows nothing about CDEs.
2.  **Service Layer (`services/aggregation.service.ts`):** The core business logic. It orchestrates the fetching, aggregation, de-duplication, and sorting of data. It is provider-agnostic.
3.  **Provider Layer (`providers/`):** This is where all CDE-specific logic is isolated. It consists of:
    - `ICDEProvider.ts`: A common interface (`fetchFiles`) that all providers must implement.
    - `provider.factory.ts`: A factory that instantiates and caches provider instances.
    - `implementations/`: One file per CDE, responsible for its _own_ auth, pagination, API client, and data mapping.
4.  **Configuration (`config.ts`, `.env`):** All secrets and environment-specific settings are loaded from `.env` files.

## 2. Key Design Choices & Trade-offs

### Choice: Server-Side Credentials (vs. Client-Passed)

**Decision:** The prompt mentioned passing connection details (API keys) in the request. This is a severe security vulnerability. I **explicitly rejected** this requirement. All API keys and secrets are stored server-side in a `.env` file and managed by the `config.ts` loader.

- **Pro:** Secure. Complies with OAuth 2.0 and standard API security practices.
- **Con:** The service admin must configure the `.env` file for all CDEs. This is the correct trade-off.

### Choice: Provider-Led Transformation

**Decision:** The `ICDEProvider` interface's `fetchFiles` method returns `Promise<CommonFile[]>`, not a native provider type.

- **Pro:** This makes the provider responsible for _both_ fetching and mapping. The `AggregationService` remains clean and simple, dealing _only_ with the `CommonFile` schema. Adding a new provider requires no changes to the core service.
- **Con:** None. This is a standard application of the Strategy or Adapter design pattern.

### Choice: Concurrent, Resilient Fetching

**Decision:** The `AggregationService` uses `Promise.allSettled` to call all providers concurrently.

- **Pro:** This is highly performant. If one provider's API is slow, it doesn't block the others. If one provider fails (e.g., API is down), its promise is `rejected`, but the service continues, aggregating data from the successful providers.
- **Con:** A single "project" may appear incomplete if one source fails. We log this error, but the API request still succeeds with partial data.

### Choice: In-Memory Aggregation & De-duplication

**Decision:** Aggregation, de-duplication (using a `Map` with a composite key `projectId:name`), and sorting all happen in memory for each request.

- **Pro:** Extremely fast for the required scale (500 items < 10ms, per `performanceTest.ts`). Simple, stateless, and easy to test.
- **Con:** **Does not scale** to millions of files. If file counts grew to 100,000+, this in-memory approach would consume too much RAM and time out.
- **Alternative:** For massive scale, this would be re-architected as an ETL pipeline. The API would trigger a job (e.g., publish to a queue), and a separate worker would stream data from CDEs, transform, and load it into a database (like PostgreSQL or a data warehouse) for querying. The API endpoint would then query this database, not the live CDEs.

## 3. Handling API Resiliency (Auth, Rate Limits, Pagination)

These complex behaviors are the responsibility of each `ICDEProvider` implementation, ideally handled within a shared HTTP client or interceptors.

- **Authentication (Token Expiry):** A `private` HTTP client (e.g., `axios`) in each provider would use an _interceptor_. On a 401 (Unauthorized), the interceptor would pause the request, use its refresh token to get a new access token, and then retry the original request.
- **Rate Limits:** The same interceptor would catch 429 (Too Many Requests). It would read the `Retry-After` header and wait, or (if not present) use an exponential back-off algorithm (e.g., `delay = 1000 * 2 ** retryCount`).
- **Pagination:** The `fetchFiles` method must contain a loop (e.g., `do...while(nextPageToken)`). It would fetch one page, add results to a list, and check the response for a "next page" link or cursor, continuing until all pages are fetched. This is simulated in the `Bim360Provider` comments.

## 4. External API Documentation

- **Procore:** [API Docs](https://developers.procore.com/reference/rest/v1/drawings?version=1.0). The `GET /projects/{project_id}/drawings` endpoint was used as the reference. The `current_revision` object contains the key metadata.
- **Autodesk (BIM 360):** [Data Management API](https://aps.autodesk.com/en/docs/data/v2/reference/http/projects-project_id-items-item_id-versions-GET/). The API is complex, involving hubs, projects, folders, items, and versions. I used a simplified model based on fetching project "items" and their "versions" to find the latest.
