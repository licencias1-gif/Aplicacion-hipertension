export type RiskLevel = 'low' | 'normal' | 'elevated' | 'stage1' | 'stage2' | 'crisis' | 'invalid';

export type BloodPressureReading = {
  id: string;
  createdAt: string;
  systolic: number;
  diastolic: number;
  heartRate?: number;
  symptoms?: string;
  note?: string;
  riskLevel: RiskLevel;
  riskLabel: string;
};

export type LikertSurvey = {
  updatedAt: string;
  usefulness: number;
  easeOfUse: number;
  designClarity: number;
  motivation: number;
  trustPrivacy: number;
  comments?: string;
};

export type AppSettings = {
  weeklyGoal: number;
};
