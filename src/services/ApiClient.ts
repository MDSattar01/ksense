import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import config from '../config';
import { RateLimitError, ServerError, ApiError } from '../errors/ApiError';
import { DataParser } from '../utils/dataParser';
import { Patient, ApiResponse, ApiPatientData, AssessmentSubmission, SubmissionResult } from '../types';

export class ApiClient {
  private apiKey: string;
  private baseUrl: string;
  private maxRetries: number;
  private requestDelay: number;
  private pageLimit: number;

  constructor(apiKey: string | null = null, baseUrl: string | null = null) {
    this.apiKey = apiKey || config.api.key;
    this.baseUrl = baseUrl || config.api.baseUrl;
    this.maxRetries = config.api.maxRetries;
    this.requestDelay = config.api.requestDelay;
    this.pageLimit = config.api.pageLimit;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private calculateBackoffDelay(attempt: number): number {
    return (Math.pow(2, attempt) + (attempt * 0.1)) * 1000;
  }
  async makeRequest<T>(
    method: string,
    endpoint: string,
    maxRetries: number | null = null,
    data: unknown = null
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const retries = maxRetries !== null ? maxRetries : this.maxRetries;

    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const requestConfig: AxiosRequestConfig = {
          method: method as any,
          url,
          headers: {
            'x-api-key': this.apiKey,
            'Content-Type': 'application/json'
          },
          timeout: 30000
        };

        if (data) {
          requestConfig.data = data;
        }

        const response: AxiosResponse<T> = await axios(requestConfig);

        if (response.status === 200) {
          return response.data;
        }

        if (response.status === 429) {
          const waitTime = this.calculateBackoffDelay(attempt);
          await this.sleep(waitTime);
          continue;
        }

        if (response.status === 500 || response.status === 503) {
          const waitTime = this.calculateBackoffDelay(attempt);
          await this.sleep(waitTime);
          continue;
        }

        throw new ApiError(
          `API request failed with status ${response.status}`,
          response.status,
          'API_ERROR'
        );

      } catch (error: unknown) {
        if (attempt === retries - 1) {
          if (error instanceof ApiError) {
            throw error;
          }

          if (axios.isAxiosError(error)) {
            const status = error.response?.status;
            if (status === 429) {
              throw new RateLimitError('Rate limit exceeded after all retries');
            }
            if (status === 500 || status === 503) {
              throw new ServerError(`Server error: ${status}`, status);
            }
            throw new ApiError(
              `API request failed: ${error.message}`,
              status || 0,
              'API_ERROR',
              error.response?.data
            );
          }

          if (error instanceof Error) {
            throw new ApiError(
              `Request setup error: ${error.message}`,
              500,
              'REQUEST_ERROR'
            );
          }

          throw new ApiError(
            'Unknown error occurred',
            500,
            'UNKNOWN_ERROR'
          );
        }

        if (axios.isAxiosError(error)) {
          const status = error.response?.status;
          if (status === 429 || status === 500 || status === 503) {
            const waitTime = this.calculateBackoffDelay(attempt);
            await this.sleep(waitTime);
            continue;
          }
        }

        const waitTime = this.calculateBackoffDelay(attempt);
        await this.sleep(waitTime);
      }
    }

    throw new ApiError(`Failed after ${retries} attempts`, 500, 'MAX_RETRIES_EXCEEDED');
  }

  async getPatients(page: number = 1, limit: number | null = null): Promise<ApiResponse<ApiPatientData[]>> {
    const pageLimit = limit !== null ? limit : this.pageLimit;
    const endpoint = `/patients?page=${page}&limit=${pageLimit}`;
    return await this.makeRequest<ApiResponse<ApiPatientData[]>>('GET', endpoint);
  }

  async getAllPatients(): Promise<Patient[]> {
    const allPatients: Patient[] = [];
    let page = 1;

    while (true) {
      const data = await this.getPatients(page);

      if (!data || !data.data || !Array.isArray(data.data)) {
        break;
      }

      for (const patientData of data.data) {
        try {
          const patient = DataParser.normalizePatient(patientData);
          if (patient.patient_id) {
            allPatients.push(patient);
          }
        } catch (error) {
        }
      }

      const pagination = data.pagination;
      if (!pagination || !pagination.hasNext) {
        break;
      }

      page++;
      await this.sleep(this.requestDelay);
    }

    return allPatients;
  }

  async submitAssessment(
    highRiskPatients: string[],
    feverPatients: string[],
    dataQualityIssues: string[]
  ): Promise<SubmissionResult> {
    const payload: AssessmentSubmission = {
      high_risk_patients: highRiskPatients,
      fever_patients: feverPatients,
      data_quality_issues: dataQualityIssues
    };

    return await this.makeRequest<SubmissionResult>('POST', '/submit-assessment', this.maxRetries, payload);
  }
}

