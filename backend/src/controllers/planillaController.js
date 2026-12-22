import { z } from 'zod';
import PlanillaModel from '../models/planillaModel.js';

export const planillaJugadorSchema = z.object({
  personaId: z.coerce.number().int().positive().optional(),
  gol: z.coerce.number().int().min(0).default(0),
  amarilla: z.coerce.number().int().min(0).default(0),
  azul: z.coerce.number().int().min(0).default(0),
  nroCamiseta: z.coerce.number().int().min(0).default(0),
  falta: z.coerce.number().int().min(0).default(0),
  suspendido: z.coerce.number().int().min(0).default(0),
  fechasSuspension: z.coerce.number().int().min(0).default(0),
  capitan: z.boolean().default(false),
  ptInicio: z.coerce.number().int().min(0).default(0),
  ptFin: z.coerce.number().int().min(0).default(0),
  stInicio: z.coerce.number().int().min(0).default(0),
  stFin: z.coerce.number().int().min(0).default(0),
});

export async function getPartidoFicha(req, res, next) {
  try {
    const data = await PlanillaModel.getPartidoFicha(req.params.partidoId);
    if (!data) return res.status(404).json({ error: 'Partido no encontrado' });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function addJugadorFicha(req, res, next) {
  try {
    if (!req.body.personaId) return res.status(400).json({ error: 'personaId requerido' });
    res.status(201).json(await PlanillaModel.addJugador(req.params.partidoId, req.body));
  } catch (err) {
    next(err);
  }
}

export async function updateJugadorFicha(req, res, next) {
  try {
    res.json(
      await PlanillaModel.updateJugador(req.params.partidoId, req.params.plantelId, req.body)
    );
  } catch (err) {
    next(err);
  }
}

export async function removeJugadorFicha(req, res, next) {
  try {
    res.json(await PlanillaModel.removeJugador(req.params.partidoId, req.params.plantelId));
  } catch (err) {
    next(err);
  }
}

export async function getTorneoPlantel(req, res, next) {
  try {
    res.json(await PlanillaModel.getTorneoPlantel(req.params.torneoId));
  } catch (err) {
    next(err);
  }
}

export async function getJugadorHistorial(req, res, next) {
  try {
    const data = await PlanillaModel.getJugadorHistorial(req.params.personaId);
    if (!data) return res.status(404).json({ error: 'Jugador no encontrado' });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getHistoricoRival(req, res, next) {
  try {
    res.json(await PlanillaModel.getHistoricoRival(req.params.equipoId));
  } catch (err) {
    next(err);
  }
}
