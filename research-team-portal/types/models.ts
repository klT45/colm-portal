export interface ModelFileItem {
  id: number;
  fileName: string;
  fileType: 'DOCUMENT' | 'SOURCE_CODE' | 'DATA';
  fileUrl: string;
  description: string | null;
  accessLevel: 'PUBLIC' | 'RESTRICTED';
  sortOrder: number;
  parentId: number | null;
  isDirectory: boolean;
  children: ModelFileItem[];
}

export interface ModelItem {
  id: number;
  name: string;
  fullName: string | null;
  description: string | null;
  version: string | null;
  coverImageUrl: string | null;
  createTime: string;
  updateTime: string;
  files: ModelFileItem[];
}
