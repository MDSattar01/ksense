import { ApiClient } from './services/ApiClient';
import { PatientProcessor } from './services/PatientProcessor';

async function main(): Promise<void> {
  try {
    const apiClient = new ApiClient();
    const processor = new PatientProcessor();

    console.log('Fetching patients...');
    const patients = await apiClient.getAllPatients();
    console.log(`Fetched ${patients.length} patients`);

    console.log('Processing patients...');
    const results = processor.processPatients(patients);

    console.log(`\nResults:`);
    console.log(`High-risk: ${results.summary.high_risk_count}`);
    console.log(`Fever: ${results.summary.fever_count}`);
    console.log(`Data quality: ${results.summary.data_quality_count}`);

    console.log('\nSubmitting assessment...');
    const submission = await apiClient.submitAssessment(
      results.high_risk_patients,
      results.fever_patients,
      results.data_quality_issues
    );

    console.log('\nSubmission Results:');
    console.log(JSON.stringify(submission, null, 2));
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
