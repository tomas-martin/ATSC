import express from 'express';
import {
  addCamisetaNumero,
  camisetaNumeroSchema,
  camisetaSchema,
  comprobanteSchema,
  createCamiseta,
  createComprobante,
  createNota,
  createPase,
  deleteCamiseta,
  deleteComprobante,
  deleteNota,
  deletePase,
  getCamiseta,
  getCtaCte,
  listCamisetas,
  listComprobantes,
  listNotas,
  listPases,
  notaSchema,
  paseSchema,
  removeCamisetaNumero,
  updateComprobante,
  updateNota,
  updatePase,
} from '../controllers/subcomisionController.js';
import { requireAuth, requireSubComision, requireWrite } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';

const router = express.Router();

router.use(requireAuth, requireSubComision);

router.get('/pases', listPases);
router.post('/pases', requireWrite, validateBody(paseSchema), createPase);
router.put('/pases/:id', requireWrite, validateBody(paseSchema), updatePase);
router.delete('/pases/:id', requireWrite, deletePase);

router.get('/comprobantes', listComprobantes);
router.post('/comprobantes', requireWrite, validateBody(comprobanteSchema), createComprobante);
router.put('/comprobantes/:id', requireWrite, validateBody(comprobanteSchema), updateComprobante);
router.delete('/comprobantes/:id', requireWrite, deleteComprobante);
router.get('/ctacte', getCtaCte);

router.get('/notas', listNotas);
router.post('/notas', requireWrite, validateBody(notaSchema), createNota);
router.put('/notas/:id', requireWrite, validateBody(notaSchema), updateNota);
router.delete('/notas/:id', requireWrite, deleteNota);

router.get('/camisetas', listCamisetas);
router.get('/camisetas/:id', getCamiseta);
router.post('/camisetas', requireWrite, validateBody(camisetaSchema), createCamiseta);
router.delete('/camisetas/:id', requireWrite, deleteCamiseta);
router.post('/camisetas/:id/numeros', requireWrite, validateBody(camisetaNumeroSchema), addCamisetaNumero);
router.delete('/camisetas/:id/numeros/:numeroId', requireWrite, removeCamisetaNumero);

export default router;
