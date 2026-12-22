import express from 'express';
import {
  exportPersonas,
  exportPlanillaCategoria,
  getAgenda,
  importPartidos,
  importPersonas,
} from '../controllers/importExportController.js';
import { requireAdmin, requireAuth } from '../middlewares/auth.js';

const router = express.Router();

router.get('/agenda', getAgenda);

router.use(requireAuth);

router.get('/export/planilla/:categoriaId', exportPlanillaCategoria);
router.get('/export/personas', exportPersonas);

router.post('/import/personas', requireAdmin, importPersonas);
router.post('/import/partidos', requireAdmin, importPartidos);

export default router;
