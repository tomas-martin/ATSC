import express from 'express';
import {
  createMensaje,
  createObservacion,
  createParametro,
  deleteMensaje,
  deleteObservacion,
  deleteParametro,
  listLogs,
  listMensajes,
  listObservaciones,
  listParametros,
  mensajeSchema,
  observacionSchema,
  parametroSchema,
  updateMensaje,
  updateObservacion,
  updateParametro,
} from '../controllers/systemController.js';
import { requireAdmin, requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/parametros', listParametros);
router.post('/parametros', validateBody(parametroSchema), createParametro);
router.put('/parametros/:id', validateBody(parametroSchema), updateParametro);
router.delete('/parametros/:id', deleteParametro);

router.get('/mensajes', listMensajes);
router.post('/mensajes', validateBody(mensajeSchema), createMensaje);
router.put('/mensajes/:id', validateBody(mensajeSchema), updateMensaje);
router.delete('/mensajes/:id', deleteMensaje);

router.get('/observaciones', listObservaciones);
router.post('/observaciones', validateBody(observacionSchema), createObservacion);
router.put('/observaciones/:id', validateBody(observacionSchema), updateObservacion);
router.delete('/observaciones/:id', deleteObservacion);

router.get('/logs', listLogs);

export default router;
