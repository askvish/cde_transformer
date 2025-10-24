1. Problem Statement
   Engineering teams use five different construction CDEs: Autodesk BIM 360, Procore,
   Viewpoint, Trimble Connect, Accnoex.
   .
   We need a single payload that lists file metadata from any combination of these sources.
   Create a Node.js (TypeScript) microservice called cde-transformer that:
1. Accepts REST requests specifying one or more CDEs plus basic connection details
   (API key / token).
1. Fetches the latest files or drawings for each requested source (use real endpoints if
   you have credentials; otherwise stub with realistic JSON and document what you
   stubbed).
1. Maps every provider’s response into the common schema below and merges them into
   a single array, sorted by updatedAt.
1. Exposes one GET endpoint /v1/files that returns the aggregated list in < 200 ms for
   500 items (mocked data is fine—focus on code structure).
   // Desired payload schema
   {
   "source": "bim360" | "procore" | "viewpoint" | "trimble" | "accnoex",
   "projectId": "string",
   "fileId": "string",
   "name": "string",
   "version": "string",
   "size": 123456,
   "downloadUrl": "https://...",
   "updatedAt": "2025-07-04T16:21:00Z"
   }
1. Functional Requirements
   Area Requirement
   Provider
   Interface
   Define a TypeScript interface ICDEProvider with fetchFiles():
   Promise<ProviderFile[]>. Implement at least two providers
   end-to-end (your choice). Stub the rest behind the same interface.
   Transformation
   Layer
   Map each provider’s native fields to the common schema. Handle:
   pagination, rate-limits (exponential back-off), and auth token expiry.
   Aggregation
   Logic
   Combine provider streams concurrently; flag duplicates (same
   projectId + name) and keep the newest version.
   API Surface GET /v1/files?providers=bim360,procore&project=<id>
   returns the unified list. Include Swagger/OpenAPI 3.
   Config All secrets via .env (dotenv). Provide a sample env.example.
   Testing Unit tests (Jest) for mapper functions and duplicate-resolution; e2e test
   hitting /v1/files with supertest and mocked HTTP calls. Aim for ≥ 80
   % coverage of core logic.
   Performance Demonstrate with a script that aggregates 500 mock records in under
   200 ms on your machine (use performance.now()).
   Documentation 1-page architecture note explaining design choices, trade-offs, and how
   you read/used the external API docs.
