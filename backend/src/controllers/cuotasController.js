import { z } from 'zod';
import CuotasModel from '../models/cuotasModel.js';

export const cuotaSchema = z.object({
  anio: z.coerce.number().int().min(2000).max(2100),
  mes: z.coerce.number().int().min(1).max(12),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Fecha inválida (YYYY-MM-DD)'),
  monto: z.coerce.number().int().min(0),
});

export async function listCuotasPersona(req, res, next) {
  try {
    res.json(await CuotasModel.listByPersona(req.params.personaId, req.query.anio || ''));
  } catch (err) {
    next(err);
  }
}

export async function upsertCuotaPersona(req, res, next) {
  try {
    res.json(await CuotasModel.upsert(req.params.personaId, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteCuotaPersona(req, res, next) {
  try {
    res.json(
      await CuotasModel.remove(req.params.personaId, req.params.anio, req.params.mes)
    );
  } catch (err) {
    next(err);
  }
}

export async function getResumenCuotas(req, res, next) {
  try {
    res.json(await CuotasModel.getResumen(req.query));
  } catch (err) {
    next(err);
  }
}
