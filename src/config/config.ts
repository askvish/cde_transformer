import dotenv from "dotenv";
dotenv.config();

export const config = {
  SERVICE_NAME: process.env.SERVICE_NAME || "cde-transformer",
  PORT: process.env.PORT || 3000,
  CDE_API_KEY: process.env.CDE_API_KEY || "default-stub-key",
  LOG_LEVEL: process.env.LOG_LEVEL || "info",
  bim360: {
    clientId: process.env.BIM360_CLIENT_ID,
    clientSecret: process.env.BIM360_CLIENT_SECRET,
    baseUrl:
      process.env.BIM360_BASE_URL || "https://developer.api.autodesk.com",
  },
  procore: {
    clientId: process.env.PROCORE_CLIENT_ID,
    clientSecret: process.env.PROCORE_CLIENT_SECRET,
    baseUrl: process.env.PROCORE_BASE_URL || "https://api.procore.com",
  },
  // ... other config variables
};

export const TOKENS = {
  bim360: process.env.BIM360_TOKEN || "",
  procore: process.env.PROCORE_TOKEN || "",
  viewpoint: process.env.VIEWPOINT_TOKEN || "",
  trimble: process.env.TRIMBLE_TOKEN || "",
  accnoex: process.env.ACCNOEX_TOKEN || "",
};

export const PAGE_SIZE = process.env.PAGE_SIZE
  ? Number(process.env.PAGE_SIZE)
  : 100;
