import { Patient, ApiPatientData } from '../types';

const INVALID_STRINGS = ['', 'N/A', 'NULL', 'INVALID', 'NONE', 'TEMP_ERROR'];

export class DataParser {
  static parseAge(ageValue: unknown): number | null {
    if (ageValue === null || ageValue === undefined) {
      return null;
    }

    if (typeof ageValue === 'number') {
      return Number.isFinite(ageValue) ? Math.floor(ageValue) : null;
    }

    if (typeof ageValue === 'string') {
      const trimmed = ageValue.trim();
      if (trimmed === '' || INVALID_STRINGS.includes(trimmed.toUpperCase())) {
        return null;
      }
      const parsed = parseInt(trimmed, 10);
      return Number.isNaN(parsed) ? null : parsed;
    }

    return null;
  }

  static parseTemperature(tempValue: unknown): number | null {
    if (tempValue === null || tempValue === undefined) {
      return null;
    }

    if (typeof tempValue === 'number') {
      return Number.isFinite(tempValue) ? tempValue : null;
    }

    if (typeof tempValue === 'string') {
      const trimmed = tempValue.trim().toUpperCase();
      if (trimmed === '' || INVALID_STRINGS.includes(trimmed)) {
        return null;
      }
      const parsed = parseFloat(trimmed);
      return Number.isNaN(parsed) ? null : parsed;
    }

    return null;
  }

  static parseBloodPressure(bpStr: string | null | undefined): [number | null, number | null] {
    if (bpStr === null || bpStr === undefined) {
      return [null, null];
    }

    const bpString = String(bpStr).trim();

    if (bpString === '' || INVALID_STRINGS.includes(bpString.toUpperCase())) {
      return [null, null];
    }

    if (!bpString.includes('/')) {
      return [null, null];
    }

    const parts = bpString.split('/');
    if (parts.length !== 2) {
      return [null, null];
    }

    try {
      const systolicStr = parts[0].trim();
      const diastolicStr = parts[1].trim();

      if (!systolicStr || !diastolicStr) {
        return [null, null];
      }

      const systolic = parseInt(systolicStr, 10);
      const diastolic = parseInt(diastolicStr, 10);

      if (Number.isNaN(systolic) || Number.isNaN(diastolic)) {
        return [null, null];
      }

      return [systolic, diastolic];
    } catch (error) {
      return [null, null];
    }
  }

  static normalizePatient(patientData: ApiPatientData): Patient {
    return {
      patient_id: patientData.patient_id || '',
      name: patientData.name || '',
      age: this.parseAge(patientData.age),
      gender: patientData.gender || '',
      blood_pressure: patientData.blood_pressure || null,
      temperature: this.parseTemperature(patientData.temperature),
      visit_date: patientData.visit_date || '',
      diagnosis: patientData.diagnosis || '',
      medications: patientData.medications || ''
    };
  }
}

