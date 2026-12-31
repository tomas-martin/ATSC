import pool from '../config/db.js';

class PlanillaModel {
  static async getPartidoFicha(partidoId) {
    const [[partido]] = await pool.query(
      `SELECT p.PartidoId AS id, p.TorneoId AS torneoId,
              t.TorneoNombre AS torneoNombre, t.TorneoFecha AS torneoFecha,
              t.TipoCategoriaId AS tipoCategoriaId, TRIM(tc.TipoCategoriaNombre) AS tipoCategoriaNombre,
              DATE_FORMAT(p.PartidoFecha, '%Y-%m-%d %H:%i') AS fecha,
              p.PartidoFechaNro AS fechaNro,
              p.EquipoIdLocal AS equipoLocalId, TRIM(el.EquipoNombre) AS equipoLocalNombre,
              (SELECT ce1.ClubEscudo FROM clubequipo ce1 WHERE ce1.EquipoId = p.EquipoIdLocal AND LENGTH(TRIM(ce1.ClubEscudo)) > 0 LIMIT 1) AS localEscudo,
              p.PartidoLocal AS golesLocal,
              p.EquipoIdVisitante AS equipoVisitanteId, TRIM(ev.EquipoNombre) AS equipoVisitanteNombre,
              (SELECT ce2.ClubEscudo FROM clubequipo ce2 WHERE ce2.EquipoId = p.EquipoIdVisitante AND LENGTH(TRIM(ce2.ClubEscudo)) > 0 LIMIT 1) AS visitanteEscudo,
              p.PartidoVisitante AS golesVisitante,
              COALESCE(p.PartidoPenalesLocal, 0) AS penalesLocal,
              COALESCE(p.PartidoPenalesVisitante, 0) AS penalesVisitante,
              p.PartidoCerrado AS cerrado,
              COALESCE(p.PartidoVideo, '') AS video
       FROM partido p
       LEFT JOIN torneo t ON t.TorneoId = p.TorneoId
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = t.TipoCategoriaId
       LEFT JOIN equipo el ON el.EquipoId = p.EquipoIdLocal
       LEFT JOIN equipo ev ON ev.EquipoId = p.EquipoIdVisitante
       WHERE p.PartidoId = ?`,
      [partidoId]
    );
    if (!partido) return null;

    const [jugadores] = await pool.query(
      `SELECT pp.PartidoId AS partidoId, pp.PlantelId AS plantelId, pp.PersonaId AS personaId,
              TRIM(pe.PersonaApellido) AS apellido, TRIM(pe.PersonaNombre) AS nombre,
              pe.PersonaDocumento AS documento,
              pp.PlantelGol AS gol, pp.PlantelAmarilla AS amarilla, pp.PlantelAzul AS azul,
              pp.PlantelNroCamiseta AS nroCamiseta, pp.PlantelFalta AS falta,
              pp.PlantelSuspendido AS suspendido, COALESCE(pp.PlantelFechasSuspension, 0) AS fechasSuspension,
              COALESCE(pp.PlantelCapitan, 0) AS capitan,
              COALESCE(pp.Plantel_PT_Inicio, 0) AS ptInicio, COALESCE(pp.Plantel_PT_Fin, 0) AS ptFin,
              COALESCE(pp.Plantel_ST_Inicio, 0) AS stInicio, COALESCE(pp.Plantel_ST_Fin, 0) AS stFin
       FROM partidoplantel pp
       INNER JOIN persona pe ON pe.PersonaId = pp.PersonaId
       WHERE pp.PartidoId = ?
       ORDER BY pp.PlantelNroCamiseta ASC, pe.PersonaApellido ASC`,
      [partidoId]
    );

    const [historial] = await pool.query(
      `SELECT p.PartidoId AS id, p.TorneoId AS torneoId,
              t.TorneoNombre AS torneoNombre, t.TorneoFecha AS torneoFecha,
              DATE_FORMAT(p.PartidoFecha, '%Y-%m-%d') AS fecha,
              p.PartidoFechaNro AS fechaNro,
              p.EquipoIdLocal AS equipoLocalId, TRIM(el.EquipoNombre) AS equipoLocalNombre,
              p.PartidoLocal AS golesLocal,
              p.EquipoIdVisitante AS equipoVisitanteId, TRIM(ev.EquipoNombre) AS equipoVisitanteNombre,
              p.PartidoVisitante AS golesVisitante
       FROM partido p
       INNER JOIN torneo t ON t.TorneoId = p.TorneoId
       LEFT JOIN equipo el ON el.EquipoId = p.EquipoIdLocal
       LEFT JOIN equipo ev ON ev.EquipoId = p.EquipoIdVisitante
       WHERE p.PartidoCerrado = 1
         AND t.TipoCategoriaId = ?
         AND (
           (p.EquipoIdLocal = ? AND p.EquipoIdVisitante = ?) OR
           (p.EquipoIdLocal = ? AND p.EquipoIdVisitante = ?)
         )
       ORDER BY p.PartidoFecha DESC
       LIMIT 30`,
      [
        partido.tipoCategoriaId || 0,
        partido.equipoLocalId,
        partido.equipoVisitanteId,
        partido.equipoVisitanteId,
        partido.equipoLocalId,
      ]
    );

    const [torneoPartidos] = await pool.query(
      `SELECT PartidoId AS id
       FROM partido
       WHERE TorneoId = ?
         AND (EquipoIdLocal IN (1, 2) OR EquipoIdVisitante IN (1, 2))
       ORDER BY PartidoFechaNro ASC, PartidoFecha ASC, PartidoId ASC`,
      [partido.torneoId]
    );
    const curIdx = torneoPartidos.findIndex((x) => Number(x.id) === Number(partidoId));
    const prevPartidoId = curIdx > 0 ? torneoPartidos[curIdx - 1].id : null;
    const nextPartidoId =
      curIdx >= 0 && curIdx < torneoPartidos.length - 1 ? torneoPartidos[curIdx + 1].id : null;

    return { partido, jugadores, historial, prevPartidoId, nextPartidoId };
  }

  static async addJugador(partidoId, d) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [[{ nextId }]] = await conn.query(
        'SELECT COALESCE(MAX(PlantelId), 0) + 1 AS nextId FROM partidoplantel WHERE PartidoId = ?',
        [partidoId]
      );
      await conn.query(
        `INSERT INTO partidoplantel (
          PartidoId, PlantelId, PersonaId, PlantelGol, PlantelAmarilla, PlantelAzul,
          PlantelNroCamiseta, PlantelFalta, PlantelSuspendido, PlantelFechasSuspension, PlantelCapitan,
          Plantel_PT_Inicio, Plantel_PT_Fin, Plantel_ST_Inicio, Plantel_ST_Fin
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          partidoId,
          nextId,
          d.personaId,
          d.gol ?? 0,
          d.amarilla ?? 0,
          d.azul ?? 0,
          d.nroCamiseta ?? 0,
          d.falta ?? 0,
          d.suspendido ?? 0,
          d.capitan ? 1 : 0,
          d.ptInicio ?? 0,
          d.ptFin ?? 0,
          d.stInicio ?? 0,
          d.stFin ?? 0,
        ]
      );
      await conn.commit();
      return this.getPartidoFicha(partidoId);
    } catch (err) {
      await conn.rollback();
      if (err.code === 'ER_DUP_ENTRY') {
        const dup = new Error('El jugador ya está cargado en la planilla de este partido');
        dup.statusCode = 409;
        throw dup;
      }
      throw err;
    } finally {
      conn.release();
    }
  }

  static async updateJugador(partidoId, plantelId, d) {
    const [res] = await pool.query(
      `UPDATE partidoplantel SET
        PlantelGol = ?, PlantelAmarilla = ?, PlantelAzul = ?,
        PlantelNroCamiseta = ?, PlantelFalta = ?, PlantelSuspendido = ?, PlantelFechasSuspension = ?,
        PlantelCapitan = ?, Plantel_PT_Inicio = ?, Plantel_PT_Fin = ?,
        Plantel_ST_Inicio = ?, Plantel_ST_Fin = ?
       WHERE PartidoId = ? AND PlantelId = ?`,
      [
        d.gol ?? 0,
        d.amarilla ?? 0,
        d.azul ?? 0,
        d.nroCamiseta ?? 0,
        d.falta ?? 0,
        d.suspendido ?? 0,
        d.fechasSuspension ?? 0,
        d.capitan ? 1 : 0,
        d.ptInicio ?? 0,
        d.ptFin ?? 0,
        d.stInicio ?? 0,
        d.stFin ?? 0,
        partidoId,
        plantelId,
      ]
    );
    if (res.affectedRows === 0) {
      const err = new Error('Registro de planilla no encontrado');
      err.statusCode = 404;
      throw err;
    }
    return this.getPartidoFicha(partidoId);
  }

  static async removeJugador(partidoId, plantelId) {
    await pool.query('DELETE FROM partidoplantel WHERE PartidoId = ? AND PlantelId = ?', [
      partidoId,
      plantelId,
    ]);
    return this.getPartidoFicha(partidoId);
  }

  static async getTorneoPlantel(torneoId) {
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
              SUM(CASE WHEN pp.PlantelSuspendido > 0 AND pp.PlantelSuspendido < 3 THEN 1 ELSE 0 END) AS suspendido,
              SUM(pp.PlantelAmarilla) AS amarilla,
              SUM(pp.PlantelAzul) AS azul,
              SUM(pp.PlantelFalta) AS falta,
              SUM(CASE WHEN pp.PlantelSuspendido > 0 AND pp.PlantelSuspendido < 3 THEN 1 ELSE 0 END) AS suspendido,
              SUM(COALESCE(pp.PlantelFechasSuspension, 0)) AS fechasAsignadas,
              SUM(CASE WHEN pp.PlantelSuspendido = 2 THEN 1 ELSE 0 END) AS fechasCumplidasAzul,
              MAX(CASE WHEN pp.PlantelSuspendido = 1 THEN 1 ELSE 0 END) AS cumplioSuspension,
              MAX(CASE WHEN pp.PlantelSuspendido = 3 THEN 1 ELSE 0 END) AS sancionEspecial
       FROM partidoplantel pp
       INNER JOIN partido p ON p.PartidoId = pp.PartidoId
       INNER JOIN persona pe ON pe.PersonaId = pp.PersonaId
       WHERE p.TorneoId = ?
       GROUP BY pp.PersonaId, pe.PersonaApellido, pe.PersonaNombre
       ORDER BY gol DESC, amarilla DESC, pe.PersonaApellido ASC`,
      [torneoId]
    );

    return rows.map((r) => {
      const am = Number(r.amarilla || 0);
      let estadoSancion = 'OK';
      if (am >= 4) {
        if (r.cumplioSuspension) estadoSancion = 'CUMPLIO';
        else if (am < 8 && r.sancionEspecial) estadoSancion = 'ESPECIAL';
        else estadoSancion = 'DEBE';
      }
      return {
        personaId: r.personaId,
        apellido: r.apellido,
        nombre: r.nombre,
        tieneFoto: Boolean(r.tieneFoto),
        pj: Number(r.pj || 0),
        gol: Number(r.gol || 0),
        amarilla: am,
        azul: Number(r.azul || 0),
        falta: Number(r.falta || 0),
        suspendido: Number(r.suspendido || 0),
        fechasAsignadas: Number(r.fechasAsignadas || 0),
        fechasCumplidasAzul: Number(r.fechasCumplidasAzul || 0),
        fechasRestantesAzul: Math.max(0, Number(r.fechasAsignadas || 0) - Number(r.fechasCumplidasAzul || 0)),
        sancionEspecial: Number(r.sancionEspecial || 0),
        estadoSancion,
      };
    });
  }

  static async getJugadorHistorial(personaId) {
    const [[persona]] = await pool.query(
      'SELECT PersonaId AS id, TRIM(PersonaApellido) AS apellido, TRIM(PersonaNombre) AS nombre, PersonaDocumento AS documento FROM persona WHERE PersonaId = ?',
      [personaId]
    );
    if (!persona) return null;

    const [porTorneo] = await pool.query(
      `SELECT t.TorneoId AS torneoId, TRIM(t.TorneoNombre) AS torneoNombre,
              t.TorneoFecha AS torneoFecha, TRIM(tc.TipoCategoriaNombre) AS categoria,
              MAX(CASE WHEN t.TorneoCampeon IN (1, 2) THEN 1 ELSE 0 END) AS esCampeon,
              (SELECT pf.PartidoId FROM partido pf WHERE pf.TorneoId = t.TorneoId AND pf.PartidoFechaNro = 21 AND pf.PartidoCerrado = 1 ORDER BY pf.PartidoId DESC LIMIT 1) AS finalPartidoId,
              (SELECT pf.EquipoIdLocal FROM partido pf WHERE pf.TorneoId = t.TorneoId AND pf.PartidoFechaNro = 21 AND pf.PartidoCerrado = 1 ORDER BY pf.PartidoId DESC LIMIT 1) AS finalLocalId,
              (SELECT pf.PartidoLocal FROM partido pf WHERE pf.TorneoId = t.TorneoId AND pf.PartidoFechaNro = 21 AND pf.PartidoCerrado = 1 ORDER BY pf.PartidoId DESC LIMIT 1) AS finalGolesLocal,
              (SELECT pf.EquipoIdVisitante FROM partido pf WHERE pf.TorneoId = t.TorneoId AND pf.PartidoFechaNro = 21 AND pf.PartidoCerrado = 1 ORDER BY pf.PartidoId DESC LIMIT 1) AS finalVisitanteId,
              (SELECT pf.PartidoVisitante FROM partido pf WHERE pf.TorneoId = t.TorneoId AND pf.PartidoFechaNro = 21 AND pf.PartidoCerrado = 1 ORDER BY pf.PartidoId DESC LIMIT 1) AS finalGolesVisitante,
              (SELECT COALESCE(pf.PartidoPenalesLocal, 0) FROM partido pf WHERE pf.TorneoId = t.TorneoId AND pf.PartidoFechaNro = 21 AND pf.PartidoCerrado = 1 ORDER BY pf.PartidoId DESC LIMIT 1) AS finalPenalesLocal,
              (SELECT COALESCE(pf.PartidoPenalesVisitante, 0) FROM partido pf WHERE pf.TorneoId = t.TorneoId AND pf.PartidoFechaNro = 21 AND pf.PartidoCerrado = 1 ORDER BY pf.PartidoId DESC LIMIT 1) AS finalPenalesVisitante,
              (SELECT ce1.ClubEscudo FROM partido pf INNER JOIN clubequipo ce1 ON ce1.EquipoId = pf.EquipoIdLocal WHERE pf.TorneoId = t.TorneoId AND pf.PartidoFechaNro = 21 AND pf.PartidoCerrado = 1 AND LENGTH(TRIM(ce1.ClubEscudo)) > 0 ORDER BY pf.PartidoId DESC LIMIT 1) AS finalLocalEscudo,
              (SELECT ce2.ClubEscudo FROM partido pf INNER JOIN clubequipo ce2 ON ce2.EquipoId = pf.EquipoIdVisitante WHERE pf.TorneoId = t.TorneoId AND pf.PartidoFechaNro = 21 AND pf.PartidoCerrado = 1 AND LENGTH(TRIM(ce2.ClubEscudo)) > 0 ORDER BY pf.PartidoId DESC LIMIT 1) AS finalVisitanteEscudo,
              SUM(CASE WHEN pp.PlantelSuspendido > 0 AND pp.PlantelSuspendido < 3 THEN 0 ELSE 1 END) AS pj,
              SUM(pp.PlantelGol) AS gol,
              SUM(pp.PlantelAmarilla) AS amarilla,
              SUM(pp.PlantelAzul) AS azul,
              SUM(pp.PlantelFalta) AS falta,
              SUM(CASE WHEN pp.PlantelSuspendido > 0 AND pp.PlantelSuspendido < 3 THEN 1 ELSE 0 END) AS suspendido,
              SUM(pp.PlantelAmarilla) AS amarilla,
              SUM(pp.PlantelAzul) AS azul,
              SUM(pp.PlantelFalta) AS falta,
              SUM(CASE WHEN pp.PlantelSuspendido > 0 AND pp.PlantelSuspendido < 3 THEN 1 ELSE 0 END) AS suspendido
       FROM partidoplantel pp
       INNER JOIN partido p ON p.PartidoId = pp.PartidoId
       INNER JOIN torneo t ON t.TorneoId = p.TorneoId
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = t.TipoCategoriaId
       WHERE pp.PersonaId = ?
       GROUP BY t.TorneoId, t.TorneoNombre, t.TorneoFecha, tc.TipoCategoriaNombre
       ORDER BY t.TorneoFecha DESC, t.TorneoId DESC`,
      [personaId]
    );

    const totales = porTorneo.reduce(
      (acc, r) => ({
        pj: acc.pj + Number(r.pj || 0),
        gol: acc.gol + Number(r.gol || 0),
        amarilla: acc.amarilla + Number(r.amarilla || 0),
        azul: acc.azul + Number(r.azul || 0),
        falta: acc.falta + Number(r.falta || 0),
        suspendido: acc.suspendido + Number(r.suspendido || 0),
      }),
      { pj: 0, gol: 0, amarilla: 0, azul: 0, falta: 0, suspendido: 0 }
    );

    const [porRival] = await pool.query(
      `SELECT t.TorneoId AS torneoId,
              CASE WHEN p.EquipoIdLocal IN (1, 2) THEN p.EquipoIdVisitante ELSE p.EquipoIdLocal END AS rivalId,
              TRIM(er.EquipoNombre) AS rivalNombre,
              (SELECT ce.ClubEscudo FROM clubequipo ce WHERE ce.EquipoId = er.EquipoId AND LENGTH(TRIM(ce.ClubEscudo)) > 0 LIMIT 1) AS rivalEscudo,
              SUM(CASE WHEN pp.PlantelSuspendido > 0 AND pp.PlantelSuspendido < 3 THEN 0 ELSE 1 END) AS pj,
              SUM(pp.PlantelGol) AS gol,
              SUM(pp.PlantelAmarilla) AS amarilla,
              SUM(pp.PlantelAzul) AS azul,
              SUM(pp.PlantelFalta) AS falta,
              SUM(CASE WHEN pp.PlantelSuspendido > 0 AND pp.PlantelSuspendido < 3 THEN 1 ELSE 0 END) AS suspendido
       FROM partidoplantel pp
       INNER JOIN partido p ON p.PartidoId = pp.PartidoId
       INNER JOIN torneo t ON t.TorneoId = p.TorneoId
       LEFT JOIN equipo er ON er.EquipoId = (CASE WHEN p.EquipoIdLocal IN (1, 2) THEN p.EquipoIdVisitante ELSE p.EquipoIdLocal END)
       WHERE pp.PersonaId = ?
       GROUP BY t.TorneoId, rivalId, er.EquipoId, er.EquipoNombre`,
      [personaId]
    );

    const [partidos] = await pool.query(
      `SELECT p.PartidoId AS id, p.TorneoId AS torneoId,
              DATE_FORMAT(p.PartidoFecha, '%Y-%m-%d %H:%i') AS fecha,
              p.PartidoFechaNro AS fechaNro,
              t.TorneoCantFecha AS cantFecha,
              t.TorneoFase AS fase,
              p.EquipoIdLocal AS equipoLocalId, TRIM(el.EquipoNombre) AS equipoLocalNombre,
              (SELECT ce1.ClubEscudo FROM clubequipo ce1 WHERE ce1.EquipoId = p.EquipoIdLocal AND LENGTH(TRIM(ce1.ClubEscudo)) > 0 LIMIT 1) AS localEscudo,
              p.PartidoLocal AS golesLocal,
              p.EquipoIdVisitante AS equipoVisitanteId, TRIM(ev.EquipoNombre) AS equipoVisitanteNombre,
              (SELECT ce2.ClubEscudo FROM clubequipo ce2 WHERE ce2.EquipoId = p.EquipoIdVisitante AND LENGTH(TRIM(ce2.ClubEscudo)) > 0 LIMIT 1) AS visitanteEscudo,
              p.PartidoVisitante AS golesVisitante,
              COALESCE(p.PartidoPenalesLocal, 0) AS penalesLocal,
              COALESCE(p.PartidoPenalesVisitante, 0) AS penalesVisitante,
              pp.PlantelGol AS gol, pp.PlantelAmarilla AS amarilla, pp.PlantelAzul AS azul,
              pp.PlantelFalta AS falta, pp.PlantelSuspendido AS suspendido
       FROM partidoplantel pp
       INNER JOIN partido p ON p.PartidoId = pp.PartidoId
       INNER JOIN torneo t ON t.TorneoId = p.TorneoId
       LEFT JOIN equipo el ON el.EquipoId = p.EquipoIdLocal
       LEFT JOIN equipo ev ON ev.EquipoId = p.EquipoIdVisitante
       WHERE pp.PersonaId = ?
       ORDER BY p.PartidoFecha DESC, p.PartidoId DESC`,
      [personaId]
    );

    return { persona, totales, porTorneo, porRival, partidos };
  }

  static async getHistoricoRival(equipoId) {
    const [partidos] = await pool.query(
      `SELECT p.PartidoId AS id, DATE_FORMAT(p.PartidoFecha, '%Y-%m-%d') AS fecha,
              TRIM(t.TorneoNombre) AS torneoNombre, TRIM(tc.TipoCategoriaNombre) AS categoria,
              p.EquipoIdLocal AS equipoLocalId, TRIM(el.EquipoNombre) AS equipoLocalNombre,
              p.PartidoLocal AS golesLocal,
              p.EquipoIdVisitante AS equipoVisitanteId, TRIM(ev.EquipoNombre) AS equipoVisitanteNombre,
              p.PartidoVisitante AS golesVisitante
       FROM partido p
       INNER JOIN torneo t ON t.TorneoId = p.TorneoId
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = t.TipoCategoriaId
       LEFT JOIN equipo el ON el.EquipoId = p.EquipoIdLocal
       LEFT JOIN equipo ev ON ev.EquipoId = p.EquipoIdVisitante
       WHERE p.PartidoCerrado = 1
         AND (
           ((p.EquipoIdLocal IN (1, 2)) AND p.EquipoIdVisitante = ?)
           OR (p.EquipoIdLocal = ? AND (p.EquipoIdVisitante IN (1, 2)))
         )
       ORDER BY p.PartidoFecha DESC`,
      [equipoId, equipoId]
    );

    let ganados = 0, empatados = 0, perdidos = 0, gf = 0, gc = 0;
    for (const m of partidos) {
      const talleresEsLocal = m.equipoLocalId === 1 || m.equipoLocalId === 2;
      const gT = talleresEsLocal ? m.golesLocal : m.golesVisitante;
      const gR = talleresEsLocal ? m.golesVisitante : m.golesLocal;
      gf += gT;
      gc += gR;
      if (gT > gR) ganados += 1;
      else if (gT === gR) empatados += 1;
      else perdidos += 1;
    }

    return {
      resumen: { pj: partidos.length, ganados, empatados, perdidos, gf, gc },
      partidos,
    };
  }
}

export default PlanillaModel;
