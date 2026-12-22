import { z } from 'zod';
import SubcomisionModel from '../models/subcomisionModel.js';

export const paseSchema = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  personaId: z.coerce.number().int().positive(),
  clubOrigenId: z.coerce.number().int().positive(),
  clubDestinoId: z.coerce.number().int().positive(),
  monto: z.coerce.number().min(0).default(0),
  ctaCte: z.coerce.number().int().min(0).max(1).default(0),
  ctaCte2: z.coerce.number().int().min(0).max(1).default(0),
  observacion: z.string().trim().max(400).default(''),
  firma: z.string().trim().max(40).default(''),
});

export const comprobanteSchema = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  monto: z.coerce.number().min(0),
  tipo: z.string().trim().min(1).max(100),
  detalle: z.string().trim().max(100).default(''),
  suma: z.coerce.number().int().min(0).max(1),
});

export const notaSchema = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  nombre: z.string().trim().min(1).max(50),
  detalle: z.string().trim().min(1).max(500),
});

export const camisetaSchema = z.object({
  nombre: z.string().trim().min(1).max(20),
  tipoCategoriaId: z.coerce.number().int().positive().nullable().optional(),
  responsableId: z.coerce.number().int().min(0).default(0),
  marca: z.string().trim().max(50).default(''),
  tipo: z.coerce.number().int().min(0).default(0),
  sponsor: z.string().trim().max(100).default(''),
  detalle: z.string().trim().max(100).default(''),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  talle: z.string().trim().max(5).default(''),
});

export const camisetaNumeroSchema = z.object({
  nro: z.coerce.number().int().min(0),
  estado: z.string().trim().max(30).default('DISPONIBLE'),
  pecho: z.coerce.number().int().min(0).max(1).default(1),
  pantalon: z.coerce.number().int().min(0).max(1).default(1),
});

export const listPases = async (req, res, next) => {
  try { res.json(await SubcomisionModel.listPases()); } catch (e) { next(e); }
};
export const createPase = async (req, res, next) => {
  try { res.status(201).json(await SubcomisionModel.createPase(req.body)); } catch (e) { next(e); }
};
export const updatePase = async (req, res, next) => {
  try { res.json(await SubcomisionModel.updatePase(req.params.id, req.body)); } catch (e) { next(e); }
};
export const deletePase = async (req, res, next) => {
  try { res.json(await SubcomisionModel.deletePase(req.params.id)); } catch (e) { next(e); }
};

export const listComprobantes = async (req, res, next) => {
  try { res.json(await SubcomisionModel.listComprobantes()); } catch (e) { next(e); }
};
export const createComprobante = async (req, res, next) => {
  try { res.status(201).json(await SubcomisionModel.createComprobante(req.body)); } catch (e) { next(e); }
};
export const updateComprobante = async (req, res, next) => {
  try { res.json(await SubcomisionModel.updateComprobante(req.params.id, req.body)); } catch (e) { next(e); }
};
export const deleteComprobante = async (req, res, next) => {
  try { res.json(await SubcomisionModel.deleteComprobante(req.params.id)); } catch (e) { next(e); }
};
export const getCtaCte = async (req, res, next) => {
  try { res.json(await SubcomisionModel.getCtaCte(req.query.desde || '2000-01-01')); } catch (e) { next(e); }
};

export const listNotas = async (req, res, next) => {
  try { res.json(await SubcomisionModel.listNotas()); } catch (e) { next(e); }
};
export const createNota = async (req, res, next) => {
  try { res.status(201).json(await SubcomisionModel.createNota(req.body, req.user)); } catch (e) { next(e); }
};
export const updateNota = async (req, res, next) => {
  try { res.json(await SubcomisionModel.updateNota(req.params.id, req.body)); } catch (e) { next(e); }
};
export const deleteNota = async (req, res, next) => {
  try { res.json(await SubcomisionModel.deleteNota(req.params.id)); } catch (e) { next(e); }
};

export const listCamisetas = async (req, res, next) => {
  try { res.json(await SubcomisionModel.listCamisetas()); } catch (e) { next(e); }
};
export const getCamiseta = async (req, res, next) => {
  try {
    const c = await SubcomisionModel.getCamiseta(req.params.id);
    if (!c) return res.status(404).json({ error: 'Juego de camisetas no encontrado' });
    res.json(c);
  } catch (e) { next(e); }
};
export const createCamiseta = async (req, res, next) => {
  try { res.status(201).json(await SubcomisionModel.createCamiseta(req.body)); } catch (e) { next(e); }
};
export const deleteCamiseta = async (req, res, next) => {
  try { res.json(await SubcomisionModel.deleteCamiseta(req.params.id)); } catch (e) { next(e); }
};
export const addCamisetaNumero = async (req, res, next) => {
  try { res.json(await SubcomisionModel.addCamisetaNumero(req.params.id, req.body)); } catch (e) { next(e); }
};
export const removeCamisetaNumero = async (req, res, next) => {
  try { res.json(await SubcomisionModel.removeCamisetaNumero(req.params.id, req.params.numeroId)); } catch (e) { next(e); }
};
