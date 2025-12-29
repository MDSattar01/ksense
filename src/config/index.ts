import { Config } from '../types';

const dotenv = require('dotenv');
dotenv.config();

function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getRequiredEnvNumber(key: string): number {
  const value = getRequiredEnv(key);
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a valid number, got: ${value}`);
  }
  return parsed;
}

const config: Config = {
  api: {
    key: getRequiredEnv('API_KEY'),
    baseUrl: getRequiredEnv('API_BASE_URL'),
    maxRetries: getRequiredEnvNumber('API_MAX_RETRIES'),
    requestDelay: getRequiredEnvNumber('API_REQUEST_DELAY'),
    pageLimit: getRequiredEnvNumber('API_PAGE_LIMIT')
  },
  server: {
    port: getRequiredEnvNumber('PORT'),
    env: getRequiredEnv('NODE_ENV')
  },
  riskScoring: {
    bp: {
      normal: { systolic: { max: 119 }, diastolic: { max: 79 }, points: 1 },
      elevated: { systolic: { min: 120, max: 129 }, diastolic: { max: 79 }, points: 2 },
      stage1: { systolic: { min: 130, max: 139 }, diastolic: { min: 80, max: 89 }, points: 3 },
      stage2: { systolic: { min: 140 }, diastolic: { min: 90 }, points: 4 }
    },
    temperature: {
      normal: { max: 99.5, points: 0 },
      lowFever: { min: 99.6, max: 100.9, points: 1 },
      highFever: { min: 101.0, points: 2 }
    },
    age: {
      under40: { max: 39, points: 1 },
      middle: { min: 40, max: 65, points: 1 },
      over65: { min: 66, points: 2 }
    },
    thresholds: {
      highRisk: 4,
      fever: 99.6
    }
  }
};

export default config;

