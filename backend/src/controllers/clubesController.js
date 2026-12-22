import { z } from 'zod';
import ClubesModel from '../models/clubesModel.js';

export const clubSchema = z.object({
  nombre: z.string().trim().min(1, 'Nombre de club requerido').max(40),
  direccion: z.string().trim().max(500).default(''),
  equiposIds: z.array(z.coerce.number().int().positive()).optional(),
});

export const equipoSchema = z.object({
  nombre: z.string().trim().min(1, 'Nombre de equipo requerido').max(40),
  campeonato: z.coerce.number().int().nullable().optional(),
});

export async function listClubes(req, res, next) {
  try {
    res.json(await ClubesModel.getAllClubes(req.query.search || ''));
  } catch (err) {
    next(err);
  }
}

export async function getClub(req, res, next) {
  try {
    const club = await ClubesModel.getClubById(req.params.id);
    if (!club) return res.status(404).json({ error: 'Club no encontrado' });
    res.json(club);
  } catch (err) {
    next(err);
  }
}

export async function createClub(req, res, next) {
  try {
    res.status(201).json(await ClubesModel.createClub(req.body));
  } catch (err) {
    next(err);
  }
}

export async function updateClub(req, res, next) {
  try {
    res.json(await ClubesModel.updateClub(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteClub(req, res, next) {
  try {
    res.json(await ClubesModel.deleteClub(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function listEquipos(req, res, next) {
  try {
    res.json(await ClubesModel.getAllEquipos(req.query.search || ''));
  } catch (err) {
    next(err);
  }
}

export async function createEquipo(req, res, next) {
  try {
    res.status(201).json(await ClubesModel.createEquipo(req.body));
  } catch (err) {
    next(err);
  }
}

export async function updateEquipo(req, res, next) {
  try {
    res.json(await ClubesModel.updateEquipo(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteEquipo(req, res, next) {
  try {
    res.json(await ClubesModel.deleteEquipo(req.params.id));
  } catch (err) {
    next(err);
  }
}
