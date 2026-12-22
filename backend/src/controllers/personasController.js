import { z } from 'zod';
import PersonasModel from '../models/personasModel.js';

export const personaSchema = z.object({
  apellido: z.string().trim().min(1, 'Apellido requerido').max(40),
  nombre: z.string().trim().min(1, 'Nombre requerido').max(40),
  fechaNac: z.string().max(10).default('1900-01-01'),
  domicilio: z.string().trim().max(40).default(''),
  localidad: z.string().trim().max(40).default(''),
  grupo: z.string().trim().max(5).default(''),
  obraSocial: z.string().trim().max(40).default(''),
  telefono: z.string().trim().max(15).default(''),
  telefono1: z.string().trim().max(15).default(''),
  telefono2: z.string().trim().max(15).default(''),
  documento: z.coerce.number().int().min(0, 'DNI inválido'),
  estado: z.coerce.number().int().min(0).max(9).default(1),
  nroCarnet: z.coerce.number().int().min(0).default(0),
  carnet: z.coerce.number().int().min(0).max(9).default(0),
  asistencia: z.coerce.number().int().min(0).max(9).default(1),
  mail: z.string().trim().max(100).default(''),
  mail2: z.string().trim().max(100).default(''),
  nSocio: z.coerce.number().int().nullable().optional(),
  rolesIds: z.array(z.coerce.number().int().positive()).optional(),
});

export const habilitacionSchema = z.object({
  anio: z.coerce.number().int().min(2000).max(2100),
  fotoPerfil: z.boolean().default(false),
  fotoDniFrente: z.boolean().default(false),
  fotoDniDorso: z.boolean().default(false),
  pagoDerecho: z.boolean().default(false),
  pagoCarnet: z.boolean().default(false),
  fichaMedica: z.boolean().default(false),
});

export async function listPersonas(req, res, next) {
  try {
    const result = await PersonasModel.list(req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function getPersona(req, res, next) {
  try {
    const persona = await PersonasModel.getById(req.params.id);
    if (!persona) return res.status(404).json({ error: 'Persona no encontrada' });
    res.json(persona);
  } catch (err) {
    next(err);
  }
}

export async function createPersona(req, res, next) {
  try {
    res.status(201).json(await PersonasModel.create(req.body));
  } catch (err) {
    next(err);
  }
}

export async function updatePersona(req, res, next) {
  try {
    res.json(await PersonasModel.update(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deletePersona(req, res, next) {
  try {
    res.json(await PersonasModel.delete(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function upsertHabilitacion(req, res, next) {
  try {
    res.json(await PersonasModel.upsertHabilitacion(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteHabilitacion(req, res, next) {
  try {
    res.json(await PersonasModel.deleteHabilitacion(req.params.id, req.params.anio));
  } catch (err) {
    next(err);
  }
}

export async function getFoto(req, res, next) {
  try {
    const foto = await PersonasModel.getFoto(req.params.id);
    if (!foto) return res.status(404).json({ error: 'Sin foto' });
    const mime = foto.extension === 'png' ? 'image/png' : 'image/jpeg';
    res.setHeader('Content-Type', mime);
    res.send(foto.buffer);
  } catch (err) {
    next(err);
  }
}

export async function uploadFoto(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ error: 'Debe adjuntar una imagen' });
    res.json(await PersonasModel.updateFoto(req.params.id, req.file.buffer, req.file.originalname));
  } catch (err) {
    next(err);
  }
}

export async function deleteFoto(req, res, next) {
  try {
    res.json(await PersonasModel.deleteFoto(req.params.id));
  } catch (err) {
    next(err);
  }
}
