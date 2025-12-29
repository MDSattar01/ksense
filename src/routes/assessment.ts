import express, { Router } from 'express';
import { AssessmentController } from '../controllers/AssessmentController';

const router: Router = express.Router();
const controller = new AssessmentController();

router.post('/process', (req, res, next) => {
  controller.processPatients(req, res, next);
});

router.post('/submit', (req, res, next) => {
  controller.submitAssessment(req, res, next);
});

router.post('/process-and-submit', (req, res, next) => {
  controller.processAndSubmit(req, res, next);
});

export default router;

