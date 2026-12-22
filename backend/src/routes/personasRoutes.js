import express from 'express';
import multer from 'multer';
import {
  createPersona,
  deleteFoto,
  deleteHabilitacion,
  deletePersona,
  getFoto,
  getPersona,
  habilitacionSchema,
  listPersonas,
  personaSchema,
  updatePersona,
  uploadFoto,
  upsertHabilitacion,
} from '../controllers/personasController.js';
import { requireAdmin, requireAuth, requireWrite } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.get('/:id/foto', getFoto);

router.use(requireAuth);

router.get('/', listPersonas);
router.get('/:id', getPersona);
router.post('/', requireWrite, validateBody(personaSchema), createPersona);
router.put('/:id', requireWrite, validateBody(personaSchema), updatePersona);
router.delete('/:id', requireAdmin, deletePersona);

router.put('/:id/habilitacion', requireWrite, validateBody(habilitacionSchema), upsertHabilitacion);
router.delete('/:id/habilitacion/:anio', requireWrite, deleteHabilitacion);

router.post('/:id/foto', requireWrite, upload.single('foto'), uploadFoto);
router.delete('/:id/foto', requireWrite, deleteFoto);

export default router;
