import express from 'express';
import {
  addJugadorCategoria,
  categoriaSchema,
  createCategoria,
  deleteCategoria,
  getCategoria,
  jugadorCategoriaSchema,
  listCandidatosCategoria,
  listCategorias,
  removeJugadorCategoria,
  updateCategoria,
} from '../controllers/categoriasController.js';
import { requireAdmin, requireAuth, requireWrite } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', listCategorias);
router.get('/:id', getCategoria);
router.get('/:id/candidatos', listCandidatosCategoria);
router.post('/', requireWrite, validateBody(categoriaSchema), createCategoria);
router.put('/:id', requireWrite, validateBody(categoriaSchema), updateCategoria);
router.delete('/:id', requireAdmin, deleteCategoria);

router.post('/:id/jugadores', requireWrite, validateBody(jugadorCategoriaSchema), addJugadorCategoria);
router.delete('/:id/jugadores/:personaId', requireWrite, removeJugadorCategoria);

export default router;
