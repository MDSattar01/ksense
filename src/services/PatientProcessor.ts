import { Patient, ProcessedPatientsResult } from '../types';
import { RiskScorer } from './RiskScorer';

export class PatientProcessor {
  processPatients(patients: Patient[]): ProcessedPatientsResult {
    const highRiskPatients: string[] = [];
    const feverPatients: string[] = [];
    const dataQualityIssues: string[] = [];

    for (const patient of patients) {
      if (RiskScorer.isHighRisk(patient)) {
        highRiskPatients.push(patient.patient_id);
      }

      if (RiskScorer.hasFever(patient)) {
        feverPatients.push(patient.patient_id);
      }

      if (RiskScorer.hasDataQualityIssue(patient)) {
        dataQualityIssues.push(patient.patient_id);
      }
    }

    highRiskPatients.sort();
    feverPatients.sort();
    dataQualityIssues.sort();

    return {
      high_risk_patients: highRiskPatients,
      fever_patients: feverPatients,
      data_quality_issues: dataQualityIssues,
      summary: {
        total_patients: patients.length,
        high_risk_count: highRiskPatients.length,
        fever_count: feverPatients.length,
        data_quality_count: dataQualityIssues.length
      }
    };
  }
}

