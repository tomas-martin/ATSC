import express from 'express';
import {
  changePassword,
  changePasswordSchema,
  getMe,
  login,
  loginSchema,
  logout,
} from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

router.post('/login', validateBody(loginSchema), login);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, getMe);
router.put('/password', requireAuth, validateBody(changePasswordSchema), changePassword);

export default router;
