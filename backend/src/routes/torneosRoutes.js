import express from 'express';
import {
  addClubTorneo,
  copiarClubesTorneo,
  createPartido,
  createTorneo,
  deletePartido,
  deleteTorneo,
  getCuerpoTecnico,
  getCuerpoTecnicoDetalle,
  getPlantelGlobal,
  getTablaGeneral,
  getTorneo,
  listPartidos,
  listTorneos,
  partidoSchema,
  removeClubTorneo,
  toggleCerrarPartido,
  torneoClubSchema,
  torneoSchema,
  updatePartido,
  updateTorneo,
} from '../controllers/torneosController.js';
import { requireAdmin, requireAuth, requireWrite } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

// Lectura pública
router.get('/', listTorneos);
router.get('/cuerpo-tecnico', getCuerpoTecnico);
router.get('/cuerpo-tecnico/:personaId/detalle', getCuerpoTecnicoDetalle);
router.get('/plantel-global', getPlantelGlobal);
router.get('/tabla-general', getTablaGeneral);
router.get('/:id', getTorneo);
router.get('/:id/partidos', listPartidos);

// Administración de Torneos
router.post('/', requireAuth, requireAdmin, validateBody(torneoSchema), createTorneo);
router.put('/:id', requireAuth, requireAdmin, validateBody(torneoSchema), updateTorneo);
router.delete('/:id', requireAuth, requireAdmin, deleteTorneo);

router.post('/:id/clubes', requireAuth, requireAdmin, validateBody(torneoClubSchema), addClubTorneo);
router.delete('/:id/clubes/:clubId/:equipoId', requireAuth, requireAdmin, removeClubTorneo);
router.post('/:id/copiar', requireAuth, requireAdmin, copiarClubesTorneo);

// Partidos y Cierre
router.post('/:id/partidos', requireAuth, requireWrite, validateBody(partidoSchema), createPartido);
router.put('/partidos/:partidoId', requireAuth, requireWrite, validateBody(partidoSchema), updatePartido);
router.delete('/partidos/:partidoId', requireAuth, requireAdmin, deletePartido);
router.post('/partidos/:partidoId/cerrar', requireAuth, requireWrite, toggleCerrarPartido);

export default router;
