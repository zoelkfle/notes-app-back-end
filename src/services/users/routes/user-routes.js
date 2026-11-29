import express from 'express';
import { addUser, getUserById, getUsersByUsername } from '../controller/user-controller.js';
import { validate } from '../../../middlewares/validator.js'; // sesuaikan nama middleware validasi Anda
import { userPayloadSchema } from '../validator/user-validator.js';

const router = express.Router();

router.post('/users', validate(userPayloadSchema), addUser);
router.get('/users/:id', getUserById);
router.get('/users', getUsersByUsername);

export default router;