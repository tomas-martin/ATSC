import express from 'express';
import {
  addJugadorAsistencia,
  asistenciaSchema,
  createAsistencia,
  deleteAsistencia,
  getAsistencia,
  listAsistencia,
  removeJugadorAsistencia,
  reporteMensualAsistencia,
  updateAsistencia,
} from '../controllers/asistenciaController.js';
import { requireAdmin, requireAuth, requireWrite } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', listAsistencia);
router.get('/reporte/mensual', reporteMensualAsistencia);
router.get('/:id', getAsistencia);
router.post('/', requireWrite, validateBody(asistenciaSchema), createAsistencia);
router.put('/:id', requireWrite, validateBody(asistenciaSchema), updateAsistencia);
router.delete('/:id', requireAdmin, deleteAsistencia);

router.post('/:id/jugadores', requireWrite, addJugadorAsistencia);
router.delete('/:id/jugadores/:personaId', requireWrite, removeJugadorAsistencia);

export default router;
