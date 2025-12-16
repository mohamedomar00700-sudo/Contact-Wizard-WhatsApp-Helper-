export interface RawRow {
  [key: string]: any;
}

export interface ProcessedContact {
  id: string;
  originalName: string;
  originalPhone: string;
  originalEmail: string;
  formattedName: string;
  formattedPhone: string;
  formattedEmail: string;
  isValidPhone: boolean;
}

export interface ColumnMapping {
  name: string;
  phone: string;
  email: string;
}

export enum Step {
  UPLOAD = 0,
  MAPPING = 1,
  PREVIEW = 2,
}
