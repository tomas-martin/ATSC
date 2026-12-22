import express from 'express';
import {
  addJugadorFicha,
  getHistoricoRival,
  getJugadorHistorial,
  getPartidoFicha,
  getTorneoPlantel,
  planillaJugadorSchema,
  removeJugadorFicha,
  updateJugadorFicha,
} from '../controllers/planillaController.js';
import { requireAdmin, requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

// Lectura pública de historial vs rival y jugador
router.get('/rival/:equipoId/historico', getHistoricoRival);
router.get('/jugador/:personaId/historial', getJugadorHistorial);

router.use(requireAuth);

router.get('/partido/:partidoId', requireAdmin, getPartidoFicha);
router.post(
  '/partido/:partidoId/jugadores',
  requireAdmin,
  validateBody(planillaJugadorSchema),
  addJugadorFicha
);
router.put(
  '/partido/:partidoId/jugadores/:plantelId',
  requireAdmin,
  validateBody(planillaJugadorSchema),
  updateJugadorFicha
);
router.delete('/partido/:partidoId/jugadores/:plantelId', requireAdmin, removeJugadorFicha);

router.get('/torneo/:torneoId/plantel', getTorneoPlantel);

export default router;
