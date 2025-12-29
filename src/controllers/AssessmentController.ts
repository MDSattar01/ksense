import { Request, Response, NextFunction } from 'express';
import { ApiClient } from '../services/ApiClient';
import { PatientProcessor } from '../services/PatientProcessor';
import { ValidationError } from '../errors/ApiError';

export class AssessmentController {
  private apiClient = new ApiClient();
  private patientProcessor = new PatientProcessor();

  async processPatients(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const patients = await this.apiClient.getAllPatients();
      const results = this.patientProcessor.processPatients(patients);
      res.json(results);
    } catch (error) {
      next(error);
    }
  }

  async submitAssessment(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { high_risk_patients, fever_patients, data_quality_issues } = req.body;

      if (!high_risk_patients || !fever_patients || !data_quality_issues) {
        throw new ValidationError('Missing required fields');
      }

      if (!Array.isArray(high_risk_patients) || !Array.isArray(fever_patients) || !Array.isArray(data_quality_issues)) {
        throw new ValidationError('All fields must be arrays');
      }

      const result = await this.apiClient.submitAssessment(
        high_risk_patients,
        fever_patients,
        data_quality_issues
      );

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async processAndSubmit(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const patients = await this.apiClient.getAllPatients();
      const processedData = this.patientProcessor.processPatients(patients);

      const submissionResult = await this.apiClient.submitAssessment(
        processedData.high_risk_patients,
        processedData.fever_patients,
        processedData.data_quality_issues
      );

      res.json({
        submission: submissionResult,
        processed_data: processedData
      });
    } catch (error) {
      next(error);
    }
  }
}

