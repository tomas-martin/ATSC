import express from 'express';
import {
  createEquipo,
  deleteEquipo,
  equipoSchema,
  listEquipos,
  updateEquipo,
} from '../controllers/clubesController.js';
import { requireAdmin, requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

router.get('/', listEquipos);
router.post('/', requireAuth, requireAdmin, validateBody(equipoSchema), createEquipo);
router.put('/:id', requireAuth, requireAdmin, validateBody(equipoSchema), updateEquipo);
router.delete('/:id', requireAuth, requireAdmin, deleteEquipo);

export default router;
