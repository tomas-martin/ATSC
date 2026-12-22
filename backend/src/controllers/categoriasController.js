import { z } from 'zod';
import CategoriasModel from '../models/categoriasModel.js';

export const categoriaSchema = z.object({
  nombre: z.string().trim().min(1, 'Nombre requerido').max(20),
  dtId: z.coerce.number().int().min(0).default(0),
  acId: z.coerce.number().int().min(0).default(0),
  pfId: z.coerce.number().int().min(0).default(0),
  dlId: z.coerce.number().int().min(0).default(0),
  clase: z.string().trim().max(10).default(''),
  hasta: z.string().trim().max(10).default(''),
  estado: z.coerce.number().int().min(0).max(9).default(1),
  fecha: z.string().max(10).default(''),
  detalle: z.string().trim().max(100).default(''),
  club: z.string().trim().max(100).default('ANDES TALLERES'),
  torneo: z.string().trim().max(20).default(''),
  tipoCategoriaId: z.coerce.number().int().positive('Tipo de categoría requerido'),
  fefusa: z.coerce.number().int().min(0).max(9).default(0),
  letra: z.coerce.number().int().nullable().optional(),
});

export const jugadorCategoriaSchema = z.object({
  personaId: z.coerce.number().int().positive(),
  puestoId: z.coerce.number().int().positive().nullable().optional(),
  jugadorOrigen: z.coerce.number().int().min(0).max(2).default(0),
});

export async function listCategorias(req, res, next) {
  try {
    res.json(await CategoriasModel.list(req.query));
  } catch (err) {
    next(err);
  }
}

export async function getCategoria(req, res, next) {
  try {
    const cat = await CategoriasModel.getById(req.params.id);
    if (!cat) return res.status(404).json({ error: 'Categoría no encontrada' });
    res.json(cat);
  } catch (err) {
    next(err);
  }
}

export async function createCategoria(req, res, next) {
  try {
    res.status(201).json(await CategoriasModel.create(req.body));
  } catch (err) {
    next(err);
  }
}

export async function updateCategoria(req, res, next) {
  try {
    res.json(await CategoriasModel.update(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteCategoria(req, res, next) {
  try {
    res.json(await CategoriasModel.delete(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function addJugadorCategoria(req, res, next) {
  try {
    res.json(await CategoriasModel.addJugador(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function removeJugadorCategoria(req, res, next) {
  try {
    res.json(await CategoriasModel.removeJugador(req.params.id, req.params.personaId));
  } catch (err) {
    next(err);
  }
}

export async function listCandidatosCategoria(req, res, next) {
  try {
    res.json(await CategoriasModel.getCandidatos(req.params.id, req.query.search || ''));
  } catch (err) {
    next(err);
  }
}
