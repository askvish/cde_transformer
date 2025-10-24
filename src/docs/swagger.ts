import fs from "fs";
import path from "path";
import YAML from "yaml";
import { OpenAPIV3 } from "openapi-types";

const specPath = path.resolve(process.cwd(), "./src/docs/openapi.yml");
const file = fs.readFileSync(specPath, "utf8");
const swaggerDoc = YAML.parse(file) as OpenAPIV3.Document;

export default swaggerDoc;
