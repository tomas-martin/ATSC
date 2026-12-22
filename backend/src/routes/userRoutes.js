import express from 'express';
import {
  createUser,
  createUserSchema,
  deleteUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserSchema,
} from '../controllers/userController.js';
import { requireAdmin, requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.post('/', validateBody(createUserSchema), createUser);
router.put('/:id', validateBody(updateUserSchema), updateUser);
router.delete('/:id', deleteUser);

export default router;
