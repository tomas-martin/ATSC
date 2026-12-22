import express from 'express';
import {
  clubSchema,
  createClub,
  deleteClub,
  getClub,
  listClubes,
  updateClub,
} from '../controllers/clubesController.js';
import { requireAdmin, requireAuth, requireWrite } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

router.get('/', listClubes);
router.get('/:id', getClub);
router.post('/', requireAuth, requireWrite, validateBody(clubSchema), createClub);
router.put('/:id', requireAuth, requireWrite, validateBody(clubSchema), updateClub);
router.delete('/:id', requireAuth, requireAdmin, deleteClub);

export default router;
