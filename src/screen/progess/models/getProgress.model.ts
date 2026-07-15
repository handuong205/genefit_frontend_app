export type ProgressStatus =
  | "ON_TRACK"
  | "FASTER"
  | "SLOWER"
  | "COMPLETED";

export interface ProgressRecord {
  progressId: number;
  recordedDate: string;
  currentWeight: number;
  progressPercent: number;
  progressStatus: ProgressStatus;
  createdAt: string;
}

export interface Pagination {
  pageNum: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface ProgressResponse {
  data: ProgressRecord[];
  pagination: Pagination;
}