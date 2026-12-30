import pool from '../config/db.js';

function mapTorneo(r) {
  return {
    id: r.TorneoId,
    nombre: String(r.TorneoNombre || '').trim(),
    fecha: String(r.TorneoFecha || '').trim(),
    tipoCategoriaId: Number(r.TipoCategoriaId || 0),
    tipoCategoriaNombre: String(r.TipoCategoriaNombre || '').trim(),
    campeonId: Number(r.TorneoCampeon || 0),
    campeonNombre: String(r.CampeonNombre || '').trim(),
    campeonEscudo: String(r.CampeonEscudo || '').trim(),
    campeon1Id: Number(r.TorneoCampeon1 || 0),
    campeon1Nombre: String(r.Campeon1Nombre || '').trim(),
    campeon1Escudo: String(r.Campeon1Escudo || '').trim(),
    campeon2Id: Number(r.TorneoCampeon2 || 0),
    campeon2Nombre: String(r.Campeon2Nombre || '').trim(),
    campeon2Escudo: String(r.Campeon2Escudo || '').trim(),
    equipoCant: Number(r.TorneoEquipoCant || 0),
    zona: Number(r.TorneoZona || 0),
    estado: Number(r.TorneoEstado ?? 0),
    cantFecha: r.TorneoCantFecha !== null ? Number(r.TorneoCantFecha) : 0,
    fase: r.TorneoFase !== null ? Number(r.TorneoFase) : 0,
    copa: r.TorneoCopa !== null ? Number(r.TorneoCopa) : 0,
    tipo: Number(r.TorneoTipo ?? 0),
    dtId: Number(r.TorneoDTId || 0),
    dtNombre: String(r.DtNombre || '').trim(),
    dtBId: Number(r.TorneoDTBId || 0),
    dtBNombre: String(r.DtBNombre || '').trim(),
    hasTalleresA: Boolean(r.hasTalleresA),
    hasTalleresB: Boolean(r.hasTalleresB),
  };
}

class TorneosModel {
  static async list({ search = '', tipoCategoriaId = '', fecha = '', estado = '' }) {
    const where = [];
    const params = [];

    const term = search.trim();
    if (term) {
      where.push('t.TorneoNombre LIKE ?');
      params.push(`%${term}%`);
    }
    if (tipoCategoriaId !== '' && tipoCategoriaId !== 'all') {
      const catIds = String(tipoCategoriaId)
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0);
      if (catIds.length > 0) {
        where.push(`t.TipoCategoriaId IN (${catIds.map(() => '?').join(',')})`);
        params.push(...catIds);
      }
    }
    if (fecha.trim()) {
      where.push('t.TorneoFecha LIKE ?');
      params.push(`%${fecha.trim()}%`);
    }
    if (estado !== '' && estado !== 'all' && Number(estado) < 2) {
      where.push('t.TorneoEstado = ?');
      params.push(Number(estado));
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT t.*, tc.TipoCategoriaNombre, e.EquipoNombre AS CampeonNombre,
              (SELECT ce.ClubEscudo FROM clubequipo ce WHERE ce.EquipoId = t.TorneoCampeon AND LENGTH(TRIM(ce.ClubEscudo)) > 0 LIMIT 1) AS CampeonEscudo,
              e1.EquipoNombre AS Campeon1Nombre,
              (SELECT ce1.ClubEscudo FROM clubequipo ce1 WHERE ce1.EquipoId = t.TorneoCampeon1 AND LENGTH(TRIM(ce1.ClubEscudo)) > 0 LIMIT 1) AS Campeon1Escudo,
              e2.EquipoNombre AS Campeon2Nombre,
              (SELECT ce2.ClubEscudo FROM clubequipo ce2 WHERE ce2.EquipoId = t.TorneoCampeon2 AND LENGTH(TRIM(ce2.ClubEscudo)) > 0 LIMIT 1) AS Campeon2Escudo,
              CONCAT(TRIM(pdt.PersonaApellido), ', ', TRIM(pdt.PersonaNombre)) AS DtNombre,
              CONCAT(TRIM(pdtb.PersonaApellido), ', ', TRIM(pdtb.PersonaNombre)) AS DtBNombre,
              EXISTS (SELECT 1 FROM torneoclub tca WHERE tca.TorneoId = t.TorneoId AND tca.EquipoId = 1) AS hasTalleresA,
              EXISTS (SELECT 1 FROM torneoclub tcb WHERE tcb.TorneoId = t.TorneoId AND tcb.EquipoId = 2) AS hasTalleresB
       FROM torneo t
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = t.TipoCategoriaId
       LEFT JOIN equipo e ON e.EquipoId = t.TorneoCampeon
       LEFT JOIN equipo e1 ON e1.EquipoId = t.TorneoCampeon1
       LEFT JOIN equipo e2 ON e2.EquipoId = t.TorneoCampeon2
       LEFT JOIN persona pdt ON pdt.PersonaId = t.TorneoDTId
       LEFT JOIN persona pdtb ON pdtb.PersonaId = t.TorneoDTBId
       ${whereSql}
       ORDER BY t.TorneoFecha DESC, t.TorneoId DESC`,
      params
    );
    return rows.map(mapTorneo);
  }

  static async getById(id) {
    const [rows] = await pool.query(
      `SELECT t.*, tc.TipoCategoriaNombre, e.EquipoNombre AS CampeonNombre,
              e1.EquipoNombre AS Campeon1Nombre, e2.EquipoNombre AS Campeon2Nombre,
              CONCAT(TRIM(pdt.PersonaApellido), ', ', TRIM(pdt.PersonaNombre)) AS DtNombre,
              CONCAT(TRIM(pdtb.PersonaApellido), ', ', TRIM(pdtb.PersonaNombre)) AS DtBNombre,
              EXISTS (SELECT 1 FROM torneoclub tca WHERE tca.TorneoId = t.TorneoId AND tca.EquipoId = 1) AS hasTalleresA,
              EXISTS (SELECT 1 FROM torneoclub tcb WHERE tcb.TorneoId = t.TorneoId AND tcb.EquipoId = 2) AS hasTalleresB
       FROM torneo t
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = t.TipoCategoriaId
       LEFT JOIN equipo e ON e.EquipoId = t.TorneoCampeon
       LEFT JOIN equipo e1 ON e1.EquipoId = t.TorneoCampeon1
       LEFT JOIN equipo e2 ON e2.EquipoId = t.TorneoCampeon2
       LEFT JOIN persona pdt ON pdt.PersonaId = t.TorneoDTId
       LEFT JOIN persona pdtb ON pdtb.PersonaId = t.TorneoDTBId
       WHERE t.TorneoId = ?`,
      [id]
    );
    if (!rows[0]) return null;

    const isBronce = /bronce/i.test(rows[0].TorneoNombre || '');
    const [posicionesRaw] = await pool.query(
      `SELECT tc.TorneoId, tc.ClubId AS clubId, tc.EquipoId AS equipoId,
              TRIM(c.ClubNombre) AS clubNombre, TRIM(e.EquipoNombre) AS equipoNombre,
              COALESCE(tc.PJ, 0) AS pj, COALESCE(tc.G, 0) AS g, COALESCE(tc.E, 0) AS e,
              COALESCE(tc.P, 0) AS p, COALESCE(tc.GF, 0) AS gf, COALESCE(tc.GC, 0) AS gc,
              COALESCE(tc.PT, 0) AS pt, COALESCE(tc.GF, 0) - COALESCE(tc.GC, 0) AS dif,
              TRIM(COALESCE(tc.ClubZona, '')) AS zona
       FROM torneoclub tc
       LEFT JOIN club c ON c.ClubId = tc.ClubId
       LEFT JOIN equipo e ON e.EquipoId = tc.EquipoId
       WHERE tc.TorneoId = ?
       ORDER BY zona ASC, pt DESC, dif DESC, gf DESC, equipoNombre ASC`,
      [id]
    );
    const hasPlayed = posicionesRaw.some((r) => Number(r.pj || 0) > 0);
    const posiciones =
      isBronce && hasPlayed
        ? posicionesRaw.filter((r) => Number(r.pj || 0) > 0)
        : posicionesRaw;

    const [fechas] = await pool.query(
      `SELECT DISTINCT PartidoFechaNro AS fechaNro
       FROM partido
       WHERE TorneoId = ?
       ORDER BY PartidoFechaNro ASC`,
      [id]
    );

    return {
      ...mapTorneo(rows[0]),
      posiciones,
      fechas: fechas.map((f) => f.fechaNro),
    };
  }

  static async create(d) {
    const [res] = await pool.query(
      `INSERT INTO torneo (
        TorneoNombre, TorneoFecha, TipoCategoriaId, TorneoCampeon, TorneoCampeon1, TorneoCampeon2,
        TorneoEquipoCant, TorneoZona, TorneoEstado, TorneoCantFecha, TorneoFase, TorneoCopa, TorneoTipo, TorneoDTId, TorneoDTBId
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.nombre,
        d.fecha,
        d.tipoCategoriaId,
        d.campeonId ?? 0,
        d.campeon1Id ?? 0,
        d.campeon2Id ?? 0,
        d.equipoCant ?? 0,
        d.zona ?? 0,
        d.estado ?? 0,
        d.cantFecha ?? 0,
        d.fase ?? 0,
        d.copa ?? 0,
        d.tipo ?? 0,
        d.dtId && Number(d.dtId) > 0 ? Number(d.dtId) : null,
        d.dtBId && Number(d.dtBId) > 0 ? Number(d.dtBId) : null,
      ]
    );
    return this.getById(res.insertId);
  }

  static async update(id, d) {
    const [res] = await pool.query(
      `UPDATE torneo SET
        TorneoNombre = ?, TorneoFecha = ?, TipoCategoriaId = ?, TorneoCampeon = ?,
        TorneoCampeon1 = ?, TorneoCampeon2 = ?,
        TorneoEquipoCant = ?, TorneoZona = ?, TorneoEstado = ?, TorneoCantFecha = ?,
        TorneoFase = ?, TorneoCopa = ?, TorneoTipo = ?, TorneoDTId = ?, TorneoDTBId = ?
      WHERE TorneoId = ?`,
      [
        d.nombre,
        d.fecha,
        d.tipoCategoriaId,
        d.campeonId ?? 0,
        d.campeon1Id ?? 0,
        d.campeon2Id ?? 0,
        d.equipoCant ?? 0,
        d.zona ?? 0,
        d.estado ?? 0,
        d.cantFecha ?? 0,
        d.fase ?? 0,
        d.copa ?? 0,
        d.tipo ?? 0,
        d.dtId && Number(d.dtId) > 0 ? Number(d.dtId) : null,
        d.dtBId && Number(d.dtBId) > 0 ? Number(d.dtBId) : null,
        id,
      ]
    );
    if (res.affectedRows === 0) {
      const err = new Error('Torneo no encontrado');
      err.statusCode = 404;
      throw err;
    }
    return this.getById(id);
  }

  static async delete(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM torneoclub WHERE TorneoId = ?', [id]);
      await conn.query('DELETE FROM partido WHERE TorneoId = ?', [id]);
      const [res] = await conn.query('DELETE FROM torneo WHERE TorneoId = ?', [id]);
      await conn.commit();
      if (res.affectedRows === 0) {
        const err = new Error('Torneo no encontrado');
        err.statusCode = 404;
        throw err;
      }
      return { ok: true };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async addClub(torneoId, { clubId, equipoId, zona = 'I' }) {
    await pool.query(
      `INSERT IGNORE INTO torneoclub (
        TorneoId, ClubId, EquipoId, ClubZona, PJ, G, E, P, GF, GC, PT, PT_PlayOff1, PT_PlayOff2, ClubCopa, DF_1
      ) VALUES (?, ?, ?, ?, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)`,
      [torneoId, clubId, equipoId, zona]
    );
    return this.getById(torneoId);
  }

  static async removeClub(torneoId, clubId, equipoId) {
    await pool.query(
      'DELETE FROM torneoclub WHERE TorneoId = ? AND ClubId = ? AND EquipoId = ?',
      [torneoId, clubId, equipoId]
    );
    return this.getById(torneoId);
  }

  static async copiarClubes(torneoId, sourceTorneoId) {
    await pool.query(
      `INSERT IGNORE INTO torneoclub (
        TorneoId, ClubId, EquipoId, ClubZona, PJ, G, E, P, GF, GC, PT, PT_PlayOff1, PT_PlayOff2, ClubCopa, DF_1
      )
      SELECT ?, ClubId, EquipoId, COALESCE(ClubZona, 'I'), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
      FROM torneoclub
      WHERE TorneoId = ?`,
      [torneoId, sourceTorneoId]
    );
    return this.getById(torneoId);
  }

  static async listPartidos(torneoId, fechaNro = '') {
    const params = [torneoId];
    let fechaSql = '';
    if (fechaNro !== '' && fechaNro !== 'all') {
      fechaSql = 'AND p.PartidoFechaNro = ?';
      params.push(Number(fechaNro));
    }
    const [rows] = await pool.query(
      `SELECT p.PartidoId AS id, p.TorneoId AS torneoId,
              DATE_FORMAT(p.PartidoFecha, '%Y-%m-%d %H:%i') AS fecha,
              p.PartidoFechaNro AS fechaNro,
              p.EquipoIdLocal AS equipoLocalId, TRIM(el.EquipoNombre) AS equipoLocalNombre,
              (SELECT ce1.ClubEscudo FROM clubequipo ce1 WHERE ce1.EquipoId = p.EquipoIdLocal AND LENGTH(TRIM(ce1.ClubEscudo)) > 0 LIMIT 1) AS localEscudo,
              (SELECT TRIM(c1.ClubDireccion) FROM clubequipo ce1 INNER JOIN club c1 ON c1.ClubId = ce1.ClubId WHERE ce1.EquipoId = p.EquipoIdLocal AND LENGTH(TRIM(c1.ClubDireccion)) > 0 LIMIT 1) AS localDireccion,
              p.PartidoLocal AS golesLocal,
              p.EquipoIdVisitante AS equipoVisitanteId, TRIM(ev.EquipoNombre) AS equipoVisitanteNombre,
              (SELECT ce2.ClubEscudo FROM clubequipo ce2 WHERE ce2.EquipoId = p.EquipoIdVisitante AND LENGTH(TRIM(ce2.ClubEscudo)) > 0 LIMIT 1) AS visitanteEscudo,
              p.PartidoVisitante AS golesVisitante,
              COALESCE(p.PartidoPenalesLocal, 0) AS penalesLocal,
              COALESCE(p.PartidoPenalesVisitante, 0) AS penalesVisitante,
              p.PartidoCerrado AS cerrado,
              COALESCE(p.PartidoVideo, '') AS video,
              COALESCE(p.PartidoFoto, 0) AS foto
       FROM partido p
       LEFT JOIN equipo el ON el.EquipoId = p.EquipoIdLocal
       LEFT JOIN equipo ev ON ev.EquipoId = p.EquipoIdVisitante
       WHERE p.TorneoId = ? ${fechaSql}
       ORDER BY p.PartidoFechaNro ASC, p.PartidoFecha ASC, p.PartidoId ASC`,
      params
    );
    return rows;
  }

  static async createPartido(torneoId, d) {
    const [res] = await pool.query(
      `INSERT INTO partido (
        PartidoFecha, PartidoFechaNro, TorneoId,
        EquipoIdLocal, PartidoLocal, EquipoIdVisitante, PartidoVisitante,
        PartidoPenalesLocal, PartidoPenalesVisitante,
        PartidoCerrado, PartidoVideo, PartidoFoto
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, 0)`,
      [
        d.fecha,
        d.fechaNro,
        torneoId,
        d.equipoLocalId,
        d.golesLocal ?? 0,
        d.equipoVisitanteId,
        d.golesVisitante ?? 0,
        d.penalesLocal ?? 0,
        d.penalesVisitante ?? 0,
        d.video || '',
      ]
    );
    return { id: res.insertId };
  }

  static async updatePartido(partidoId, d) {
    const [res] = await pool.query(
      `UPDATE partido SET
        PartidoFecha = ?, PartidoFechaNro = ?,
        EquipoIdLocal = ?, PartidoLocal = ?,
        EquipoIdVisitante = ?, PartidoVisitante = ?,
        PartidoPenalesLocal = ?, PartidoPenalesVisitante = ?,
        PartidoVideo = ?
      WHERE PartidoId = ?`,
      [
        d.fecha,
        d.fechaNro,
        d.equipoLocalId,
        d.golesLocal ?? 0,
        d.equipoVisitanteId,
        d.golesVisitante ?? 0,
        d.penalesLocal ?? 0,
        d.penalesVisitante ?? 0,
        d.video || '',
        partidoId,
      ]
    );
    if (res.affectedRows === 0) {
      const err = new Error('Partido no encontrado');
      err.statusCode = 404;
      throw err;
    }
    return { ok: true };
  }

  static async deletePartido(partidoId) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM partidoplantel WHERE PartidoId = ?', [partidoId]);
      const [res] = await conn.query('DELETE FROM partido WHERE PartidoId = ?', [partidoId]);
      await conn.commit();
      if (res.affectedRows === 0) {
        const err = new Error('Partido no encontrado');
        err.statusCode = 404;
        throw err;
      }
      return { ok: true };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async toggleCerrarPartido(partidoId, payload = {}) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      const [[p]] = await conn.query('SELECT * FROM partido WHERE PartidoId = ? FOR UPDATE', [partidoId]);
      if (!p) {
        const err = new Error('Partido no encontrado');
        err.statusCode = 404;
        throw err;
      }

      const equipoLocalId = payload.equipoLocalId ?? p.EquipoIdLocal;
      const equipoVisitanteId = payload.equipoVisitanteId ?? p.EquipoIdVisitante;
      const golesLocal = payload.golesLocal ?? p.PartidoLocal;
      const golesVisitante = payload.golesVisitante ?? p.PartidoVisitante;
      const penalesLocal = payload.penalesLocal ?? p.PartidoPenalesLocal ?? 0;
      const penalesVisitante = payload.penalesVisitante ?? p.PartidoPenalesVisitante ?? 0;
      const fecha = payload.fecha ?? p.PartidoFecha;

      await conn.query(
        `UPDATE partido
         SET EquipoIdLocal = ?, EquipoIdVisitante = ?, PartidoLocal = ?, PartidoVisitante = ?,
             PartidoPenalesLocal = ?, PartidoPenalesVisitante = ?, PartidoFecha = ?
         WHERE PartidoId = ?`,
        [equipoLocalId, equipoVisitanteId, golesLocal, golesVisitante, penalesLocal, penalesVisitante, fecha, partidoId]
      );

      const [[torneo]] = await conn.query(
        'SELECT TorneoTipo, TorneoCantFecha, TorneoFase FROM torneo WHERE TorneoId = ?',
        [p.TorneoId]
      );
      const puntosVictoria = Number(torneo?.TorneoTipo) === 1 ? 2 : 3;
      const cantFecha = Number(torneo?.TorneoCantFecha ?? 999);
      const isFinalDirecta =
        Number(torneo?.TorneoCantFecha ?? 0) === 0 && Number(torneo?.TorneoFase ?? 0) === 2;

      let ptL = 0, pgL = 0, peL = 0, ppL = 0;
      let ptV = 0, pgV = 0, peV = 0, ppV = 0;

      if (golesLocal > golesVisitante) {
        ptL = puntosVictoria; pgL = 1; ppV = 1;
      } else if (golesLocal === golesVisitante) {
        ptL = 1; peL = 1; ptV = 1; peV = 1;
      } else {
        ppL = 1; ptV = puntosVictoria; pgV = 1;
      }

      const nextCerrado = Number(p.PartidoCerrado) === 0 ? 1 : 0;
      const sign = nextCerrado === 1 ? 1 : -1;

      if (Number(p.PartidoFechaNro) <= cantFecha) {
        await conn.query(
          `UPDATE torneoclub
           SET PJ = GREATEST(0, COALESCE(PJ, 0) + ?),
               G  = GREATEST(0, COALESCE(G, 0)  + ?),
               E  = GREATEST(0, COALESCE(E, 0)  + ?),
               P  = GREATEST(0, COALESCE(P, 0)  + ?),
               GF = GREATEST(0, COALESCE(GF, 0) + ?),
               GC = GREATEST(0, COALESCE(GC, 0) + ?),
               PT = GREATEST(0, COALESCE(PT, 0) + ?),
               DF_1 = (GREATEST(0, COALESCE(GF, 0) + ?)) - (GREATEST(0, COALESCE(GC, 0) + ?))
           WHERE TorneoId = ? AND EquipoId = ?`,
          [
            sign,
            sign * pgL,
            sign * peL,
            sign * ppL,
            sign * golesLocal,
            sign * golesVisitante,
            sign * ptL,
            sign * golesLocal,
            sign * golesVisitante,
            p.TorneoId,
            equipoLocalId,
          ]
        );

        await conn.query(
          `UPDATE torneoclub
           SET PJ = GREATEST(0, COALESCE(PJ, 0) + ?),
               G  = GREATEST(0, COALESCE(G, 0)  + ?),
               E  = GREATEST(0, COALESCE(E, 0)  + ?),
               P  = GREATEST(0, COALESCE(P, 0)  + ?),
               GF = GREATEST(0, COALESCE(GF, 0) + ?),
               GC = GREATEST(0, COALESCE(GC, 0) + ?),
               PT = GREATEST(0, COALESCE(PT, 0) + ?),
               DF_1 = (GREATEST(0, COALESCE(GF, 0) + ?)) - (GREATEST(0, COALESCE(GC, 0) + ?))
           WHERE TorneoId = ? AND EquipoId = ?`,
          [
            sign,
            sign * pgV,
            sign * peV,
            sign * ppV,
            sign * golesVisitante,
            sign * golesLocal,
            sign * ptV,
            sign * golesVisitante,
            sign * golesLocal,
            p.TorneoId,
            equipoVisitanteId,
          ]
        );
      }

      await conn.query('UPDATE partido SET PartidoCerrado = ? WHERE PartidoId = ?', [
        nextCerrado,
        partidoId,
      ]);

      // Si es la Final (fecha 21 o Final directa), al cerrar guarda el ganador como TorneoCampeon y finaliza el torneo; al reabrir lo limpia
      if (Number(p.PartidoFechaNro) === 21 || isFinalDirecta) {
        if (nextCerrado === 1) {
          let ganadorId = 0;
          if (golesLocal !== golesVisitante) {
            ganadorId = golesLocal > golesVisitante ? equipoLocalId : equipoVisitanteId;
          } else if (penalesLocal !== penalesVisitante) {
            ganadorId = penalesLocal > penalesVisitante ? equipoLocalId : equipoVisitanteId;
          }
          if (ganadorId > 0) {
            await conn.query('UPDATE torneo SET TorneoCampeon = ?, TorneoEstado = 1 WHERE TorneoId = ?', [
              ganadorId,
              p.TorneoId,
            ]);
          } else {
            await conn.query('UPDATE torneo SET TorneoEstado = 1 WHERE TorneoId = ?', [p.TorneoId]);
          }
        } else if (nextCerrado === 0) {
          await conn.query('UPDATE torneo SET TorneoCampeon = 0, TorneoEstado = 0 WHERE TorneoId = ?', [
            p.TorneoId,
          ]);
        }
      }

      await conn.commit();
      return { ok: true, cerrado: nextCerrado };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
  static async getPlantelGlobal({ search = '', fecha = '', tipoCategoriaId = '', estado = '0' }) {
    const where = [];
    const params = [];
    if (estado !== 'all' && estado !== '') {
      where.push('pe.PersonaEstado = ?');
      params.push(Number(estado));
    }
    if (fecha) {
      where.push('t.TorneoFecha = ?');
      params.push(String(fecha));
    }
    if (tipoCategoriaId && tipoCategoriaId !== 'all') {
      const catIds = String(tipoCategoriaId)
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0);
      if (catIds.length > 0) {
        where.push(`t.TipoCategoriaId IN (${catIds.map(() => '?').join(',')})`);
        params.push(...catIds);
      }
    }
    if (search) {
      where.push("(CONCAT(pe.PersonaApellido, ' ', pe.PersonaNombre) LIKE ? OR t.TorneoNombre LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }
    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT pp.PersonaId AS personaId,
              TRIM(pe.PersonaApellido) AS apellido,
              TRIM(pe.PersonaNombre) AS nombre,
              OCTET_LENGTH(pe.PersonaFoto) > 0 AS tieneFoto,
              SUM(CASE WHEN pp.PlantelSuspendido > 0 AND pp.PlantelSuspendido < 3 THEN 0 ELSE 1 END) AS pj,
              SUM(pp.PlantelGol) AS gol,
              SUM(pp.PlantelAmarilla) AS amarilla,
              SUM(pp.PlantelAzul) AS azul,
              SUM(pp.PlantelFalta) AS falta,
              SUM(CASE WHEN pp.PlantelSuspendido > 0 AND pp.PlantelSuspendido < 3 THEN 1 ELSE 0 END) AS suspendido
       FROM partidoplantel pp
       INNER JOIN partido p ON p.PartidoId = pp.PartidoId
       INNER JOIN torneo t ON t.TorneoId = p.TorneoId
       INNER JOIN persona pe ON pe.PersonaId = pp.PersonaId
       ${whereSql}
       GROUP BY pp.PersonaId, pe.PersonaApellido, pe.PersonaNombre, pe.PersonaFoto
       ORDER BY pe.PersonaApellido ASC, pe.PersonaNombre ASC`,
      params
    );
    return rows.map((r) => ({
      personaId: r.personaId,
      apellido: r.apellido,
      nombre: r.nombre,
      tieneFoto: Boolean(r.tieneFoto),
      pj: Number(r.pj || 0),
      gol: Number(r.gol || 0),
      amarilla: Number(r.amarilla || 0),
      azul: Number(r.azul || 0),
      falta: Number(r.falta || 0),
      suspendido: Number(r.suspendido || 0),
    }));
  }

  static async getTablaGeneral({ fecha, divisional = 'ORO', semestre = 'APERTURA', tipoCategoriaId = '' }) {
    const params = [String(fecha || new Date().getFullYear())];
    let filterSql = '';
    if (tipoCategoriaId) {
      filterSql += ' AND t.TipoCategoriaId = ?';
      params.push(Number(tipoCategoriaId));
    } else {
      filterSql += " AND UPPER(cat.TipoCategoriaNombre) REGEXP 'C ?15|C ?17|C ?20'";
      if (divisional && divisional !== 'ALL') {
        filterSql += ' AND UPPER(t.TorneoNombre) LIKE ?';
        params.push(`%${String(divisional).toUpperCase()}%`);
      }
    }
    if (semestre && semestre !== 'ALL') {
      filterSql += ' AND UPPER(t.TorneoNombre) LIKE ?';
      params.push(`%${String(semestre).toUpperCase()}%`);
    }

    const [rows] = await pool.query(
      `SELECT tc.ClubId AS clubId,
              TRIM(c.ClubNombre) AS clubNombre,
              SUM(COALESCE(tc.PJ, 0)) AS pj,
              SUM(COALESCE(tc.G, 0)) AS g,
              SUM(COALESCE(tc.E, 0)) AS e,
              SUM(COALESCE(tc.P, 0)) AS p,
              SUM(COALESCE(tc.GF, 0)) AS gf,
              SUM(COALESCE(tc.GC, 0)) AS gc,
              SUM(COALESCE(tc.GF, 0)) - SUM(COALESCE(tc.GC, 0)) AS dif,
              SUM(COALESCE(tc.PT, 0)) AS pt
       FROM torneoclub tc
       INNER JOIN torneo t ON t.TorneoId = tc.TorneoId
       INNER JOIN tipocategoria cat ON cat.TipoCategoriaId = t.TipoCategoriaId
       LEFT JOIN club c ON c.ClubId = tc.ClubId
       WHERE t.TorneoFecha = ?
         AND COALESCE(t.TorneoCopa, 0) = 0
         AND COALESCE(t.TorneoTipo, 0) = 0
         ${filterSql}
       GROUP BY tc.ClubId, c.ClubNombre
       ${String(divisional).toUpperCase() === 'BRONCE' ? 'HAVING pj > 0' : ''}
       ORDER BY pt DESC, dif DESC, gf DESC`,
      params
    );

    return rows.map((r) => ({
      clubId: Number(r.clubId || 0),
      clubNombre: String(r.clubNombre || '').trim(),
      pj: Number(r.pj || 0),
      g: Number(r.g || 0),
      e: Number(r.e || 0),
      p: Number(r.p || 0),
      gf: Number(r.gf || 0),
      gc: Number(r.gc || 0),
      dif: Number(r.dif || 0),
      pt: Number(r.pt || 0),
    }));
  }
  static async getCuerpoTecnico({ search = '', fecha = '', tipoCategoriaId = '', estado = 'all' }) {
    const whereBase = [];
    const paramsBase = [];

    if (fecha) {
      whereBase.push('t.TorneoFecha LIKE ?');
      paramsBase.push(`%${String(fecha).trim()}%`);
    }
    if (tipoCategoriaId && tipoCategoriaId !== 'all') {
      const catIds = String(tipoCategoriaId)
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0);
      if (catIds.length > 0) {
        whereBase.push(`t.TipoCategoriaId IN (${catIds.map(() => '?').join(',')})`);
        paramsBase.push(...catIds);
      }
    }
    const baseFilterSql = whereBase.length > 0 ? `AND ${whereBase.join(' AND ')}` : '';

    // Seleccionar asignaciones de DT (TorneoDTId para A/único, TorneoDTBId para B cuando juegan ambos)
    const outerWhere = [];
    const outerParams = [];
    if (estado !== 'all' && estado !== '') {
      outerWhere.push('pdt.PersonaEstado = ?');
      outerParams.push(Number(estado));
    }
    if (search.trim()) {
      outerWhere.push("(CONCAT(pdt.PersonaApellido, ' ', pdt.PersonaNombre) LIKE ? OR sub.torneoNombre LIKE ?)");
      outerParams.push(`%${search.trim()}%`, `%${search.trim()}%`);
    }
    const outerWhereSql = outerWhere.length > 0 ? `WHERE ${outerWhere.join(' AND ')}` : '';

    const [torneoRows] = await pool.query(
      `SELECT sub.TorneoId, sub.dtId, sub.equipoId,
              TRIM(pdt.PersonaApellido) AS apellido,
              TRIM(pdt.PersonaNombre) AS nombre,
              pdt.PersonaEstado AS estado,
              OCTET_LENGTH(pdt.PersonaFoto) > 0 AS tieneFoto,
              sub.tipo, sub.campeonId, sub.categoria
       FROM (
         SELECT t.TorneoId, t.TorneoDTId AS dtId,
                TRIM(t.TorneoNombre) AS torneoNombre,
                t.TorneoTipo AS tipo,
                t.TorneoCampeon AS campeonId,
                TRIM(tc.TipoCategoriaNombre) AS categoria,
                CASE
                  WHEN EXISTS (SELECT 1 FROM torneoclub a WHERE a.TorneoId = t.TorneoId AND a.EquipoId = 1) THEN 1
                  WHEN EXISTS (SELECT 1 FROM torneoclub b WHERE b.TorneoId = t.TorneoId AND b.EquipoId = 2) THEN 2
                  ELSE 0
                END AS equipoId
         FROM torneo t
         LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = t.TipoCategoriaId
         WHERE t.TorneoDTId IS NOT NULL AND t.TorneoDTId > 0 ${baseFilterSql}
         UNION ALL
         SELECT t.TorneoId, t.TorneoDTBId AS dtId,
                TRIM(t.TorneoNombre) AS torneoNombre,
                t.TorneoTipo AS tipo,
                t.TorneoCampeon AS campeonId,
                TRIM(tc.TipoCategoriaNombre) AS categoria,
                2 AS equipoId
         FROM torneo t
         LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = t.TipoCategoriaId
         WHERE t.TorneoDTBId IS NOT NULL AND t.TorneoDTBId > 0
           AND EXISTS (SELECT 1 FROM torneoclub a WHERE a.TorneoId = t.TorneoId AND a.EquipoId = 1)
           AND EXISTS (SELECT 1 FROM torneoclub b WHERE b.TorneoId = t.TorneoId AND b.EquipoId = 2)
           ${baseFilterSql}
       ) sub
       INNER JOIN persona pdt ON pdt.PersonaId = sub.dtId
       ${outerWhereSql}`,
      [...paramsBase, ...paramsBase, ...outerParams]
    );

    if (torneoRows.length === 0) return [];

    // Partidos cerrados de Talleres en esos torneos
    const torneoIds = Array.from(new Set(torneoRows.map((r) => r.TorneoId)));
    const [partidos] = await pool.query(
      `SELECT p.TorneoId, p.EquipoIdLocal, p.EquipoIdVisitante,
              p.PartidoLocal, p.PartidoVisitante,
              COALESCE(p.PartidoPenalesLocal, 0) AS penL,
              COALESCE(p.PartidoPenalesVisitante, 0) AS penV
       FROM partido p
       WHERE p.TorneoId IN (${torneoIds.map(() => '?').join(',')})
         AND p.PartidoCerrado = 1
         AND (p.EquipoIdLocal IN (1, 2) OR p.EquipoIdVisitante IN (1, 2))`,
      torneoIds
    );

    // Agrupar partidos por torneo
    const matchByTorneo = new Map();
    for (const m of partidos) {
      if (!matchByTorneo.has(m.TorneoId)) matchByTorneo.set(m.TorneoId, []);
      matchByTorneo.get(m.TorneoId).push(m);
    }

    // Consolidar métricas por DT
    const dtMap = new Map();
    for (const tr of torneoRows) {
      if (!dtMap.has(tr.dtId)) {
        dtMap.set(tr.dtId, {
          personaId: tr.dtId,
          apellido: tr.apellido,
          nombre: tr.nombre,
          estado: Number(tr.estado ?? 0),
          tieneFoto: Boolean(tr.tieneFoto),
          torneos: 0,
          titulos: 0,
          pj: 0,
          pg: 0,
          pe: 0,
          pp: 0,
          gf: 0,
          gc: 0,
          ptsObtenidos: 0,
          ptsPosibles: 0,
          categoriasSet: new Set(),
        });
      }
      const d = dtMap.get(tr.dtId);
      const targetEq = Number(tr.equipoId || 0);
      d.torneos += 1;
      if (targetEq > 0 ? Number(tr.campeonId) === targetEq : Number(tr.campeonId) === 1 || Number(tr.campeonId) === 2) {
        d.titulos += 1;
      }
      if (tr.categoria) d.categoriasSet.add(tr.categoria);

      const ptsWin = Number(tr.tipo) === 1 ? 2 : 3;
      const ms = (matchByTorneo.get(tr.TorneoId) || []).filter((m) =>
        targetEq > 0
          ? Number(m.EquipoIdLocal) === targetEq || Number(m.EquipoIdVisitante) === targetEq
          : true
      );
      for (const m of ms) {
        const isLocal =
          targetEq > 0
            ? Number(m.EquipoIdLocal) === targetEq
            : Number(m.EquipoIdLocal) === 1 || Number(m.EquipoIdLocal) === 2;
        const gf = isLocal ? Number(m.PartidoLocal || 0) : Number(m.PartidoVisitante || 0);
        const gc = isLocal ? Number(m.PartidoVisitante || 0) : Number(m.PartidoLocal || 0);
        d.pj += 1;
        d.gf += gf;
        d.gc += gc;
        d.ptsPosibles += ptsWin;
        if (gf > gc) {
          d.pg += 1;
          d.ptsObtenidos += ptsWin;
        } else if (gf === gc) {
          d.pe += 1;
          d.ptsObtenidos += 1;
        } else {
          d.pp += 1;
        }
      }
    }

    return Array.from(dtMap.values())
      .map((d) => ({
        personaId: d.personaId,
        apellido: d.apellido,
        nombre: d.nombre,
        estado: d.estado,
        tieneFoto: d.tieneFoto,
        torneos: d.torneos,
        titulos: d.titulos,
        pj: d.pj,
        pg: d.pg,
        pe: d.pe,
        pp: d.pp,
        gf: d.gf,
        gc: d.gc,
        dif: d.gf - d.gc,
        efectividad: d.ptsPosibles > 0 ? Number(((d.ptsObtenidos / d.ptsPosibles) * 100).toFixed(1)) : 0,
        pctPg: d.pj > 0 ? Number(((d.pg / d.pj) * 100).toFixed(1)) : 0,
        gfPj: d.pj > 0 ? Number((d.gf / d.pj).toFixed(2)) : 0,
        gcPj: d.pj > 0 ? Number((d.gc / d.pj).toFixed(2)) : 0,
        categorias: Array.from(d.categoriasSet).sort((a, b) => a.localeCompare(b, 'es')),
      }))
      .sort((a, b) => b.titulos - a.titulos || b.efectividad - a.efectividad || b.pj - a.pj);
  }

  static async getCuerpoTecnicoDetalle(personaId) {
    const [[persona]] = await pool.query(
      `SELECT PersonaId AS id, TRIM(PersonaApellido) AS apellido, TRIM(PersonaNombre) AS nombre,
              OCTET_LENGTH(PersonaFoto) > 0 AS tieneFoto
       FROM persona WHERE PersonaId = ?`,
      [personaId]
    );
    if (!persona) return null;

    const [torneos] = await pool.query(
      `SELECT sub.*
       FROM (
         SELECT t.TorneoId AS torneoId, TRIM(t.TorneoNombre) AS torneoNombre,
                t.TorneoFecha AS torneoFecha, TRIM(tc.TipoCategoriaNombre) AS categoria,
                COALESCE(t.TorneoTipo, 0) AS tipo,
                COALESCE(t.TorneoCopa, 0) AS copa,
                t.TorneoCampeon AS campeonId,
                t.TorneoEstado AS estado,
                COALESCE(t.TorneoCantFecha, 0) AS cantFecha,
                COALESCE(t.TorneoFase, 0) AS fase,
                CASE
                  WHEN EXISTS (SELECT 1 FROM torneoclub a WHERE a.TorneoId = t.TorneoId AND a.EquipoId = 1) THEN 1
                  WHEN EXISTS (SELECT 1 FROM torneoclub b WHERE b.TorneoId = t.TorneoId AND b.EquipoId = 2) THEN 2
                  ELSE 0
                END AS equipoId
         FROM torneo t
         LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = t.TipoCategoriaId
         WHERE t.TorneoDTId = ?
         UNION ALL
         SELECT t.TorneoId AS torneoId, TRIM(t.TorneoNombre) AS torneoNombre,
                t.TorneoFecha AS torneoFecha, TRIM(tc.TipoCategoriaNombre) AS categoria,
                COALESCE(t.TorneoTipo, 0) AS tipo,
                COALESCE(t.TorneoCopa, 0) AS copa,
                t.TorneoCampeon AS campeonId,
                t.TorneoEstado AS estado,
                COALESCE(t.TorneoCantFecha, 0) AS cantFecha,
                COALESCE(t.TorneoFase, 0) AS fase,
                2 AS equipoId
         FROM torneo t
         LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = t.TipoCategoriaId
         WHERE t.TorneoDTBId = ?
           AND EXISTS (SELECT 1 FROM torneoclub a WHERE a.TorneoId = t.TorneoId AND a.EquipoId = 1)
           AND EXISTS (SELECT 1 FROM torneoclub b WHERE b.TorneoId = t.TorneoId AND b.EquipoId = 2)
       ) sub
       ORDER BY sub.torneoFecha DESC, sub.torneoId DESC, sub.equipoId ASC`,
      [personaId, personaId]
    );

    const torneoIds = Array.from(new Set(torneos.map((t) => t.torneoId)));
    let matchByTorneo = new Map();
    let tableByTorneo = new Map();
    if (torneoIds.length > 0) {
      const [partidos] = await pool.query(
        `SELECT p.PartidoId AS id, p.TorneoId,
                DATE_FORMAT(p.PartidoFecha, '%Y-%m-%d') AS fecha,
                p.PartidoFechaNro AS fechaNro,
                p.EquipoIdLocal AS equipoLocalId,
                TRIM(el.EquipoNombre) AS equipoLocalNombre,
                (SELECT ce1.ClubEscudo FROM clubequipo ce1 WHERE ce1.EquipoId = p.EquipoIdLocal AND LENGTH(TRIM(ce1.ClubEscudo)) > 0 LIMIT 1) AS localEscudo,
                p.PartidoLocal AS golesLocal,
                p.EquipoIdVisitante AS equipoVisitanteId,
                TRIM(ev.EquipoNombre) AS equipoVisitanteNombre,
                (SELECT ce2.ClubEscudo FROM clubequipo ce2 WHERE ce2.EquipoId = p.EquipoIdVisitante AND LENGTH(TRIM(ce2.ClubEscudo)) > 0 LIMIT 1) AS visitanteEscudo,
                p.PartidoVisitante AS golesVisitante,
                COALESCE(p.PartidoPenalesLocal, 0) AS penalesLocal,
                COALESCE(p.PartidoPenalesVisitante, 0) AS penalesVisitante
         FROM partido p
         LEFT JOIN equipo el ON el.EquipoId = p.EquipoIdLocal
         LEFT JOIN equipo ev ON ev.EquipoId = p.EquipoIdVisitante
         WHERE p.TorneoId IN (${torneoIds.map(() => '?').join(',')})
           AND p.PartidoCerrado = 1
           AND (p.EquipoIdLocal IN (1, 2) OR p.EquipoIdVisitante IN (1, 2))
         ORDER BY p.PartidoFecha ASC, p.PartidoFechaNro ASC, p.PartidoId ASC`,
        torneoIds
      );
      for (const m of partidos) {
        if (!matchByTorneo.has(m.TorneoId)) matchByTorneo.set(m.TorneoId, []);
        matchByTorneo.get(m.TorneoId).push(m);
      }

      const [tablaRows] = await pool.query(
        `SELECT tc.TorneoId, tc.EquipoId,
                TRIM(COALESCE(tc.ClubZona, '')) AS zona,
                COALESCE(tc.PJ, 0) AS pj,
                COALESCE(tc.PT, 0) AS pt,
                COALESCE(tc.GF, 0) - COALESCE(tc.GC, 0) AS dif,
                COALESCE(tc.GF, 0) AS gf
         FROM torneoclub tc
         WHERE tc.TorneoId IN (${torneoIds.map(() => '?').join(',')})
         ORDER BY tc.TorneoId ASC, zona ASC, pt DESC, dif DESC, gf DESC`,
        torneoIds
      );
      for (const r of tablaRows) {
        if (!tableByTorneo.has(r.TorneoId)) tableByTorneo.set(r.TorneoId, []);
        tableByTorneo.get(r.TorneoId).push(r);
      }
    }

    const PLAYOFF_START = { 32: 17, 16: 18, 8: 19, 4: 20, 2: 21 };
    const PLAYOFF_STAGE = {
      17: { rank: 1, label: '16vos' },
      18: { rank: 2, label: 'Octavos' },
      19: { rank: 3, label: 'Cuartos' },
      20: { rank: 4, label: 'Semis' },
      21: { rank: 5, label: 'Final' },
      22: { rank: 4, label: '3° Puesto' },
    };

    const porTorneo = torneos.map((t) => {
      const ptsWin = Number(t.tipo) === 1 ? 2 : 3;
      const targetEq = Number(t.equipoId || 0);
      const ms = (matchByTorneo.get(t.torneoId) || []).filter((m) =>
        targetEq > 0
          ? Number(m.equipoLocalId) === targetEq || Number(m.equipoVisitanteId) === targetEq
          : true
      );
      const cantFecha = Number(t.cantFecha || 0);
      const fase = Number(t.fase || 0);
      const esCampeon =
        targetEq > 0
          ? Number(t.campeonId) === targetEq ? 1 : 0
          : Number(t.campeonId) === 1 || Number(t.campeonId) === 2 ? 1 : 0;

      let pj = 0, pg = 0, pe = 0, pp = 0, gf = 0, gc = 0, ptsObt = 0, ptsPos = 0;
      let maxPlayoffRank = 0;
      let maxPlayoffLabel = 'Fase Reg.';
      let hasPlayoffMatch = false;
      let tercerPuestoGanado = false;

      for (const m of ms) {
        const isLocal =
          targetEq > 0
            ? Number(m.equipoLocalId) === targetEq
            : Number(m.equipoLocalId) === 1 || Number(m.equipoLocalId) === 2;
        const gLocal = Number(m.golesLocal || 0);
        const gVis = Number(m.golesVisitante || 0);
        const gF = isLocal ? gLocal : gVis;
        const gC = isLocal ? gVis : gLocal;
        const penL = Number(m.penalesLocal || 0);
        const penV = Number(m.penalesVisitante || 0);
        const penF = isLocal ? penL : penV;
        const penC = isLocal ? penV : penL;
        pj += 1; gf += gF; gc += gC; ptsPos += ptsWin;
        if (gF > gC) { pg += 1; ptsObt += ptsWin; }
        else if (gF === gC) { pe += 1; ptsObt += 1; }
        else pp += 1;

        const n = Number(m.fechaNro || 0);
        let pIdx = 0;
        if (n >= 17 && n <= 22 && (cantFecha === 0 || n > cantFecha)) {
          pIdx = n;
        } else if (fase > 0 && n > cantFecha && PLAYOFF_START[fase]) {
          pIdx = PLAYOFF_START[fase] + (n - cantFecha - 1);
        }
        if (pIdx && PLAYOFF_STAGE[pIdx]) {
          hasPlayoffMatch = true;
          if (pIdx === 22) {
            const hasPen = penL > 0 || penV > 0;
            const won = gF > gC || (gF === gC && hasPen && penF > penC);
            tercerPuestoGanado = won;
            if (maxPlayoffRank <= 4) {
              maxPlayoffRank = 4;
              maxPlayoffLabel = won ? '3° Puesto' : '4° Puesto';
            }
          } else if (PLAYOFF_STAGE[pIdx].rank > maxPlayoffRank) {
            maxPlayoffRank = PLAYOFF_STAGE[pIdx].rank;
            maxPlayoffLabel = PLAYOFF_STAGE[pIdx].label;
          }
        }
      }

      if (esCampeon) {
        maxPlayoffRank = 6;
        maxPlayoffLabel = 'Campeón';
      } else if (!hasPlayoffMatch && fase === 0) {
        maxPlayoffLabel = 'Liga';
      }

      // Calcular posición en tabla regular (por zona si Talleres pertenece a una)
      const allTable = tableByTorneo.get(t.torneoId) || [];
      const talleresRow = allTable.find((r) =>
        targetEq > 0
          ? Number(r.EquipoId) === targetEq
          : Number(r.EquipoId) === 1 || Number(r.EquipoId) === 2
      );
      let posicionRegular = null;
      let totalEquipos = null;
      if (talleresRow && Number(talleresRow.pj || 0) > 0) {
        const sameZone = allTable.filter((r) => r.zona === talleresRow.zona);
        const poolRows = sameZone.length >= 2 ? sameZone : allTable;
        const sorted = [...poolRows].sort(
          (a, b) =>
            Number(b.pt || 0) - Number(a.pt || 0) ||
            Number(b.dif || 0) - Number(a.dif || 0) ||
            Number(b.gf || 0) - Number(a.gf || 0)
        );
        const idx = sorted.findIndex((r) => Number(r.EquipoId) === Number(talleresRow.EquipoId));
        if (idx >= 0) {
          posicionRegular = idx + 1;
          totalEquipos = sorted.length;
        }
      }

      return {
        torneoId: t.torneoId,
        torneoNombre: t.torneoNombre,
        torneoFecha: t.torneoFecha,
        categoria: t.categoria,
        cantFecha,
        fase,
        tipo: Number(t.tipo || 0),
        copa: Number(t.copa || 0),
        esCampeon,
        posicionRegular,
        totalEquipos,
        etapaPlayoffRank: maxPlayoffRank,
        etapaPlayoffLabel: maxPlayoffLabel,
        tercerPuestoGanado,
        pj, pg, pe, pp, gf, gc,
        dif: gf - gc,
        efectividad: ptsPos > 0 ? Number(((ptsObt / ptsPos) * 100).toFixed(1)) : 0,
        gfPj: pj > 0 ? Number((gf / pj).toFixed(2)) : 0,
        gcPj: pj > 0 ? Number((gc / pj).toFixed(2)) : 0,
        partidos: ms.map((m) => ({
          id: m.id,
          fecha: m.fecha,
          fechaNro: m.fechaNro,
          cantFecha,
          fase,
          equipoLocalId: Number(m.equipoLocalId),
          equipoLocalNombre: m.equipoLocalNombre,
          localEscudo: m.localEscudo,
          golesLocal: Number(m.golesLocal || 0),
          equipoVisitanteId: Number(m.equipoVisitanteId),
          equipoVisitanteNombre: m.equipoVisitanteNombre,
          visitanteEscudo: m.visitanteEscudo,
          golesVisitante: Number(m.golesVisitante || 0),
          penalesLocal: Number(m.penalesLocal || 0),
          penalesVisitante: Number(m.penalesVisitante || 0),
        })),
      };
    });

    return {
      persona: { ...persona, tieneFoto: Boolean(persona.tieneFoto) },
      porTorneo,
    };
  }
}

export default TorneosModel;
