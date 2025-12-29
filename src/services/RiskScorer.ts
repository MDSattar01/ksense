import { Patient } from '../types';
import { DataParser } from '../utils/dataParser';
import config from '../config';

export class RiskScorer {
  static calculateBpRisk(bpStr: string | null): number {
    const [systolic, diastolic] = DataParser.parseBloodPressure(bpStr);

    if (systolic === null || diastolic === null) {
      return 0;
    }

    if (systolic >= 140 || diastolic >= 90) {
      return 4;
    }

    if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
      return 3;
    }

    if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
      return 2;
    }

    return 1;
  }

  static calculateTemperatureRisk(temperature: number | null): number {
    if (temperature === null || temperature === undefined) {
      return 0;
    }

    const tempConfig = config.riskScoring.temperature;

    if (temperature <= tempConfig.normal.max) {
      return tempConfig.normal.points;
    } else if (temperature <= tempConfig.lowFever.max) {
      return tempConfig.lowFever.points;
    } else {
      return tempConfig.highFever.points;
    }
  }

  static calculateAgeRisk(age: number | null): number {
    if (age === null || age === undefined) {
      return 0;
    }

    const ageConfig = config.riskScoring.age;

    if (age < 40) {
      return ageConfig.under40.points;
    } else if (age <= 65) {
      return ageConfig.middle.points;
    } else {
      return ageConfig.over65.points;
    }
  }

  static calculateTotalRisk(patient: Patient): number {
    const bpScore = this.calculateBpRisk(patient.blood_pressure);
    const tempScore = this.calculateTemperatureRisk(patient.temperature);
    const ageScore = this.calculateAgeRisk(patient.age);

    return bpScore + tempScore + ageScore;
  }

  static hasDataQualityIssue(patient: Patient): boolean {
    const [systolic, diastolic] = DataParser.parseBloodPressure(patient.blood_pressure);
    if (systolic === null || diastolic === null) {
      return true;
    }

    if (patient.temperature === null || patient.temperature === undefined) {
      return true;
    }

    if (patient.age === null || patient.age === undefined) {
      return true;
    }

    return false;
  }

  static hasFever(patient: Patient): boolean {
    return patient.temperature !== null &&
           patient.temperature !== undefined &&
           patient.temperature >= config.riskScoring.thresholds.fever;
  }

  static isHighRisk(patient: Patient): boolean {
    const totalRisk = this.calculateTotalRisk(patient);
    return totalRisk >= config.riskScoring.thresholds.highRisk;
  }
}

