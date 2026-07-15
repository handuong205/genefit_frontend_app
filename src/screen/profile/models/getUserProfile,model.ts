import { ActivityLevel, Gender, Goal } from "./createFirstProfile.model";

export type UserRole = "GUEST" | "MEMBER" | "ADMIN";


export interface UserProfile {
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
  targetWeightKg: number;
  baseTargetCalorie: number;
  targetDate: string;
}

export interface UserResponse {
  userId: number;
  username: string;
  email: string;
  role: UserRole;
  userProfile: UserProfile | null;
}
