import { ProgressStatus } from "./getProgress.model";

export interface WeightProgress {
  progressId: number;
  userId: number;
  recordedDate: string;
  startWeight: number;
  currentWeight: number;
  targetWeight: number;
  targetDate: string;
  expectedProgressPercent: number;
  actualProgressPercent: number;
  differencePercent: number;
  progressStatus: ProgressStatus;
  message: string;
}