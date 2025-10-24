export type CDESource =
  | "bim360"
  | "procore"
  | "viewpoint"
  | "trimble"
  | "aconex";

export interface IFileMetadata {
  source: CDESource;
  projectId: string;
  fileId: string;
  name: string;
  version: string;
  size: number; // in bytes
  downloadUrl: string;
  updatedAt: string; // ISO 8601 string
}

export interface ProcoreFile {
  id: number;
  project_id: number;
  file_name: string;
  latest_version: {
    version: number;
    file_size: number;
    download_url: string;
    updated_at: string; // "YYYY-MM-DDTHH:MM:SSZ"
  };
}

export interface Bim360File {
  data: {
    id: string;
    attributes: {
      displayName: string;
      fileType: string;
      createTime: string;
      lastModifiedTime: string;
      versionNumber: number;
      extension: {
        dataDetails: {
          size: number;
        };
      };
    };
  };
  related: {
    links: {
      download: string;
    };
  };
}
