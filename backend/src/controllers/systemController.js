import { z } from 'zod';
import SystemModel from '../models/systemModel.js';

export const parametroSchema = z.object({
  nombre: z.string().trim().min(1, 'Nombre requerido').max(50),
  valor: z.string().trim().max(200).default(''),
  html: z.string().default(''),
});

export const mensajeSchema = z.object({
  id: z.coerce.number().int().positive('ID debe ser mayor a 0').optional(),
  linea1: z.string().trim().min(1, 'Línea 1 requerida').max(60),
  linea2: z.string().trim().min(1, 'Línea 2 requerida').max(60),
  linea3: z.string().trim().max(60).default(''),
});

export const observacionSchema = z.object({
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Formato de fecha inválido (YYYY-MM-DD)'),
  texto: z.string().trim().min(1, 'Texto requerido').max(100),
});

export async function listParametros(req, res, next) {
  try {
    res.json(await SystemModel.getParametros());
  } catch (err) {
    next(err);
  }
}

export async function createParametro(req, res, next) {
  try {
    res.status(201).json(await SystemModel.createParametro(req.body));
  } catch (err) {
    next(err);
  }
}

export async function updateParametro(req, res, next) {
  try {
    res.json(await SystemModel.updateParametro(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteParametro(req, res, next) {
  try {
    res.json(await SystemModel.deleteParametro(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function listMensajes(req, res, next) {
  try {
    res.json(await SystemModel.getMensajes());
  } catch (err) {
    next(err);
  }
}

export async function createMensaje(req, res, next) {
  try {
    if (!req.body.id) {
      return res.status(400).json({ error: 'MensajeId requerido' });
    }
    res.status(201).json(await SystemModel.createMensaje(req.body));
  } catch (err) {
    next(err);
  }
}

export async function updateMensaje(req, res, next) {
  try {
    res.json(await SystemModel.updateMensaje(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteMensaje(req, res, next) {
  try {
    res.json(await SystemModel.deleteMensaje(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function listObservaciones(req, res, next) {
  try {
    res.json(await SystemModel.getObservaciones());
  } catch (err) {
    next(err);
  }
}

export async function createObservacion(req, res, next) {
  try {
    res.status(201).json(await SystemModel.createObservacion(req.body));
  } catch (err) {
    next(err);
  }
}

export async function updateObservacion(req, res, next) {
  try {
    res.json(await SystemModel.updateObservacion(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteObservacion(req, res, next) {
  try {
    res.json(await SystemModel.deleteObservacion(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function listLogs(req, res, next) {
  try {
    res.json(await SystemModel.getLogs(req.query.limit));
  } catch (err) {
    next(err);
  }
}
