import { z } from 'zod';
import AsistenciaModel from '../models/asistenciaModel.js';

export const asistenciaSchema = z.object({
  tipoCategoriaId: z.coerce.number().int().positive('Categoría requerida'),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (YYYY-MM-DD)'),
  horaInicio: z.string().trim().max(20).default(''),
  horaFin: z.string().trim().max(20).default(''),
  dtId: z.coerce.number().int().min(0).default(0),
  acId: z.coerce.number().int().min(0).default(0),
  pfId: z.coerce.number().int().min(0).default(0),
});

export async function listAsistencia(req, res, next) {
  try {
    res.json(await AsistenciaModel.list(req.query));
  } catch (err) {
    next(err);
  }
}

export async function getAsistencia(req, res, next) {
  try {
    const data = await AsistenciaModel.getById(req.params.id);
    if (!data) return res.status(404).json({ error: 'Asistencia no encontrada' });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function createAsistencia(req, res, next) {
  try {
    res.status(201).json(await AsistenciaModel.create(req.body, req.user.id));
  } catch (err) {
    next(err);
  }
}

export async function updateAsistencia(req, res, next) {
  try {
    res.json(await AsistenciaModel.update(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteAsistencia(req, res, next) {
  try {
    res.json(await AsistenciaModel.delete(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function addJugadorAsistencia(req, res, next) {
  try {
    const personaId = Number(req.body.personaId);
    if (!personaId) return res.status(400).json({ error: 'personaId requerido' });
    res.json(await AsistenciaModel.addJugador(req.params.id, personaId));
  } catch (err) {
    next(err);
  }
}

export async function removeJugadorAsistencia(req, res, next) {
  try {
    res.json(await AsistenciaModel.removeJugador(req.params.id, req.params.personaId));
  } catch (err) {
    next(err);
  }
}

export async function reporteMensualAsistencia(req, res, next) {
  try {
    res.json(await AsistenciaModel.getReporteMensual(req.query));
  } catch (err) {
    next(err);
  }
}
