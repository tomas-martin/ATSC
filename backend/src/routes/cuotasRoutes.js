import express from 'express';
import {
  cuotaSchema,
  deleteCuotaPersona,
  getResumenCuotas,
  listCuotasPersona,
  upsertCuotaPersona,
} from '../controllers/cuotasController.js';
import { requireAuth, requireCuotasAccess, requireWrite } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

router.use(requireAuth, requireCuotasAccess);

router.get('/resumen', getResumenCuotas);
router.get('/persona/:personaId', listCuotasPersona);
router.post('/persona/:personaId', requireWrite, validateBody(cuotaSchema), upsertCuotaPersona);
router.delete('/persona/:personaId/:anio/:mes', requireWrite, deleteCuotaPersona);

export default router;
