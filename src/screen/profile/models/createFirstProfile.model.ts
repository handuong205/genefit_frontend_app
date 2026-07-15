export type Gender = "MALE" | "FEMALE" | "OTHER";

export type Goal =
  | "LOSE_WEIGHT"
  | "GAIN_WEIGHT"
  | "MAINTAIN";

export type ActivityLevel =
  | "SEDENTARY"
  | "LIGHTLY_ACTIVE"
  | "MODERATELY_ACTIVE"
  | "VERY_ACTIVE";
  
export interface UserProfileRequest {
  firstName: string;
  lastName: string;
  dateOfBirth: string; // YYYY-MM-DD
  occupation: string;
  heightCm: number;
  weightKg: number;
  age: number;
  gender: Gender;
  goal: Goal;
  activityLevel: ActivityLevel;
  targetWeightKg?: number;
  targetDate: string; // YYYY-MM-DD
  medicalConditions: string[];
  allergies: string[];
}
