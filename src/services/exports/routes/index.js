import { Router } from 'express';
import { exportNotes } from '../controller/exports-controller.js';
import authenticateToken from '../../../middlewares/auth.js';
import { validate } from '../../../middlewares/validator.js';
import { exportPayloadSchema } from '../validator/schema.js';

const router = Router();

router.post('/export/notes', authenticateToken, validate(exportPayloadSchema),  exportNotes);

export default router;