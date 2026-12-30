import { z } from 'zod';
import TorneosModel from '../models/torneosModel.js';

export const torneoSchema = z.object({
  nombre: z.string().trim().min(1, 'Nombre de torneo requerido').max(60),
  fecha: z.string().trim().min(1, 'Año requerido').max(4),
  tipoCategoriaId: z.coerce.number().int().positive('Tipo de categoría requerido'),
  campeonId: z.coerce.number().int().min(0).default(0),
  campeon1Id: z.coerce.number().int().min(0).default(0),
  campeon2Id: z.coerce.number().int().min(0).default(0),
  equipoCant: z.coerce.number().int().min(0).default(0),
  zona: z.coerce.number().int().min(0).default(0),
  estado: z.coerce.number().int().min(0).max(2).default(0),
  cantFecha: z.coerce.number().int().min(0).default(0),
  fase: z.coerce.number().int().min(0).default(0),
  copa: z.coerce.number().int().min(0).default(0),
  tipo: z.coerce.number().int().min(0).max(2).default(0),
  dtId: z.coerce.number().int().min(0).default(0),
  dtBId: z.coerce.number().int().min(0).default(0),
});

export const torneoClubSchema = z.object({
  clubId: z.coerce.number().int().positive(),
  equipoId: z.coerce.number().int().positive(),
  zona: z.string().trim().max(3).default('I'),
});

export const partidoSchema = z.object({
  fecha: z.string().min(1, 'Fecha y hora requeridas'),
  fechaNro: z.coerce.number().int().min(1),
  equipoLocalId: z.coerce.number().int().positive(),
  golesLocal: z.coerce.number().int().min(0).default(0),
  equipoVisitanteId: z.coerce.number().int().positive(),
  golesVisitante: z.coerce.number().int().min(0).default(0),
  penalesLocal: z.coerce.number().int().min(0).default(0),
  penalesVisitante: z.coerce.number().int().min(0).default(0),
  video: z.string().trim().max(400).default(''),
});

export async function getCuerpoTecnico(req, res, next) {
  try {
    const data = await TorneosModel.getCuerpoTecnico({
      search: req.query.search || '',
      fecha: req.query.fecha || '',
      tipoCategoriaId: req.query.tipoCategoriaId || '',
      estado: req.query.estado ?? 'all',
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getCuerpoTecnicoDetalle(req, res, next) {
  try {
    const data = await TorneosModel.getCuerpoTecnicoDetalle(req.params.personaId);
    if (!data) return res.status(404).json({ error: 'Técnico no encontrado' });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getPlantelGlobal(req, res, next) {
  try {
    const data = await TorneosModel.getPlantelGlobal({
      search: req.query.search || '',
      fecha: req.query.fecha || '',
      tipoCategoriaId: req.query.tipoCategoriaId || '',
      estado: req.query.estado ?? '0',
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getTablaGeneral(req, res, next) {
  try {
    const data = await TorneosModel.getTablaGeneral({
      fecha: req.query.fecha,
      divisional: req.query.divisional,
      semestre: req.query.semestre,
      tipoCategoriaId: req.query.tipoCategoriaId,
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function listTorneos(req, res, next) {
  try {
    res.json(await TorneosModel.list(req.query));
  } catch (err) {
    next(err);
  }
}

export async function getTorneo(req, res, next) {
  try {
    const t = await TorneosModel.getById(req.params.id);
    if (!t) return res.status(404).json({ error: 'Torneo no encontrado' });
    res.json(t);
  } catch (err) {
    next(err);
  }
}

export async function createTorneo(req, res, next) {
  try {
    res.status(201).json(await TorneosModel.create(req.body));
  } catch (err) {
    next(err);
  }
}

export async function updateTorneo(req, res, next) {
  try {
    res.json(await TorneosModel.update(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deleteTorneo(req, res, next) {
  try {
    res.json(await TorneosModel.delete(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function addClubTorneo(req, res, next) {
  try {
    res.json(await TorneosModel.addClub(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function removeClubTorneo(req, res, next) {
  try {
    res.json(
      await TorneosModel.removeClub(req.params.id, req.params.clubId, req.params.equipoId)
    );
  } catch (err) {
    next(err);
  }
}

export async function copiarClubesTorneo(req, res, next) {
  try {
    const sourceId = Number(req.body.sourceTorneoId);
    if (!sourceId) return res.status(400).json({ error: 'sourceTorneoId requerido' });
    res.json(await TorneosModel.copiarClubes(req.params.id, sourceId));
  } catch (err) {
    next(err);
  }
}

export async function listPartidos(req, res, next) {
  try {
    res.json(await TorneosModel.listPartidos(req.params.id, req.query.fechaNro || ''));
  } catch (err) {
    next(err);
  }
}

export async function createPartido(req, res, next) {
  try {
    res.status(201).json(await TorneosModel.createPartido(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
}

export async function updatePartido(req, res, next) {
  try {
    res.json(await TorneosModel.updatePartido(req.params.partidoId, req.body));
  } catch (err) {
    next(err);
  }
}

export async function deletePartido(req, res, next) {
  try {
    res.json(await TorneosModel.deletePartido(req.params.partidoId));
  } catch (err) {
    next(err);
  }
}

export async function toggleCerrarPartido(req, res, next) {
  try {
    res.json(await TorneosModel.toggleCerrarPartido(req.params.partidoId, req.body || {}));
  } catch (err) {
    next(err);
  }
}
