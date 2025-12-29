export interface Patient {
  patient_id: string;
  name: string;
  age: number | null;
  gender: string;
  blood_pressure: string | null;
  temperature: number | null;
  visit_date: string;
  diagnosis: string;
  medications: string;
}

export interface ApiPatientData {
  patient_id?: string;
  name?: string;
  age?: number | string;
  gender?: string;
  blood_pressure?: string;
  temperature?: number | string;
  visit_date?: string;
  diagnosis?: string;
  medications?: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface ApiResponse<T> {
  data: T;
  pagination?: PaginationInfo;
  metadata?: {
    timestamp: string;
    version: string;
    requestId?: string;
  };
}

export interface ProcessedPatientsResult {
  high_risk_patients: string[];
  fever_patients: string[];
  data_quality_issues: string[];
  summary: {
    total_patients: number;
    high_risk_count: number;
    fever_count: number;
    data_quality_count: number;
  };
}

export interface AssessmentSubmission {
  high_risk_patients: string[];
  fever_patients: string[];
  data_quality_issues: string[];
}

export interface SubmissionResult {
  success: boolean;
  message: string;
  results: {
    score: number;
    percentage: number;
    status: string;
    breakdown: {
      high_risk: {
        score: number;
        max: number;
        correct: number;
        submitted: number;
        matches: number;
      };
      fever: {
        score: number;
        max: number;
        correct: number;
        submitted: number;
        matches: number;
      };
      data_quality: {
        score: number;
        max: number;
        correct: number;
        submitted: number;
        matches: number;
      };
    };
    feedback: {
      strengths: string[];
      issues: string[];
    };
    attempt_number: number;
    remaining_attempts: number;
    is_personal_best: boolean;
    can_resubmit: boolean;
  };
}

export type LogLevel = 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';

export interface ApiConfig {
  key: string;
  baseUrl: string;
  maxRetries: number;
  requestDelay: number;
  pageLimit: number;
}

export interface ServerConfig {
  port: number;
  env: string;
}

export interface RiskScoringConfig {
  bp: {
    normal: { systolic: { max: number }; diastolic: { max: number }; points: number };
    elevated: { systolic: { min: number; max: number }; diastolic: { max: number }; points: number };
    stage1: { systolic: { min: number; max: number }; diastolic: { min: number; max: number }; points: number };
    stage2: { systolic: { min: number }; diastolic: { min: number }; points: number };
  };
  temperature: {
    normal: { max: number; points: number };
    lowFever: { min: number; max: number; points: number };
    highFever: { min: number; points: number };
  };
  age: {
    under40: { max: number; points: number };
    middle: { min: number; max: number; points: number };
    over65: { min: number; points: number };
  };
  thresholds: {
    highRisk: number;
    fever: number;
  };
}

export interface Config {
  api: ApiConfig;
  server: ServerConfig;
  riskScoring: RiskScoringConfig;
}

