import pool from '../config/db.js';

function toCsv(headers, rows) {
  const esc = (v) => {
    const s = String(v ?? '').replace(/"/g, '""');
    return /[",\n\r]/.test(s) ? `"${s}"` : s;
  };
  const lines = [headers.map(esc).join(',')];
  for (const r of rows) {
    lines.push(r.map(esc).join(','));
  }
  return '\uFEFF' + lines.join('\r\n');
}

export async function getAgenda(req, res, next) {
  try {
    const [partidos] = await pool.query(
      `SELECT p.PartidoId AS id, DATE_FORMAT(p.PartidoFecha, '%Y-%m-%d %H:%i') AS fecha,
              p.PartidoFechaNro AS fechaNro,
              t.TorneoCantFecha AS cantFecha,
              t.TorneoFase AS fase,
              t.TipoCategoriaId AS tipoCategoriaId,
              TRIM(tc.TipoCategoriaNombre) AS categoria,
              p.EquipoIdLocal AS equipoLocalId,
              p.EquipoIdVisitante AS equipoVisitanteId,
              TRIM(el.EquipoNombre) AS local, TRIM(ev.EquipoNombre) AS visitante
       FROM partido p
       INNER JOIN torneo t ON t.TorneoId = p.TorneoId
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = t.TipoCategoriaId
       LEFT JOIN equipo el ON el.EquipoId = p.EquipoIdLocal
       LEFT JOIN equipo ev ON ev.EquipoId = p.EquipoIdVisitante
       WHERE p.PartidoFecha >= CURDATE()
         AND p.PartidoFecha <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
         AND (p.EquipoIdLocal IN (1, 2) OR p.EquipoIdVisitante IN (1, 2))
       ORDER BY p.PartidoFecha ASC`
    );

    const [observaciones] = await pool.query(
      `SELECT ObservacionesId AS id, DATE_FORMAT(ObservacionesFecha, '%Y-%m-%d') AS fecha,
              TRIM(ObservacionesTexto) AS texto
       FROM observaciones
       WHERE ObservacionesFecha >= CURDATE()
         AND ObservacionesFecha <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
       ORDER BY ObservacionesFecha ASC`
    );

    res.json({ partidos, observaciones });
  } catch (err) {
    next(err);
  }
}

export async function exportPlanillaCategoria(req, res, next) {
  try {
    const { categoriaId } = req.params;
    const [[cat]] = await pool.query(
      'SELECT TRIM(CategoriaNombre) AS nombre FROM categoria WHERE CategoriaId = ?',
      [categoriaId]
    );
    if (!cat) return res.status(404).json({ error: 'Categoría no encontrada' });

    const [rows] = await pool.query(
      `SELECT TRIM(p.PersonaApellido) AS apellido, TRIM(p.PersonaNombre) AS nombre,
              p.PersonaDocumento AS dni, DATE_FORMAT(p.PersonaFNac, '%Y-%m-%d') AS fnac,
              p.PersonaNroCarnet AS carnet, TRIM(COALESCE(pu.PuestoNombre, '')) AS puesto,
              CASE cj.JugadorOrigen WHEN 1 THEN 'LIBRE' WHEN 2 THEN 'PASE' ELSE 'PROPIO' END AS origen
       FROM categoriajugador cj
       INNER JOIN persona p ON p.PersonaId = cj.PersonaId
       LEFT JOIN puesto pu ON pu.PuestoId = cj.PuestoId
       WHERE cj.CategoriaId = ?
       ORDER BY p.PersonaApellido ASC, p.PersonaNombre ASC`,
      [categoriaId]
    );

    const csv = toCsv(
      ['Apellido', 'Nombre', 'DNI', 'Fecha Nac.', 'Carnet', 'Puesto', 'Origen'],
      rows.map((r) => [r.apellido, r.nombre, r.dni, r.fnac, r.carnet, r.puesto, r.origen])
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="planilla_${cat.nombre}.csv"`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
}

export async function exportPersonas(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT TRIM(PersonaApellido) AS apellido, TRIM(PersonaNombre) AS nombre,
              PersonaDocumento AS dni, DATE_FORMAT(PersonaFNac, '%Y-%m-%d') AS fnac,
              TRIM(PersonaTelefono) AS tel, TRIM(COALESCE(PersonaMail, '')) AS mail,
              PersonaNroCarnet AS carnet, PersonaEstado AS estado
       FROM persona
       ORDER BY PersonaApellido ASC, PersonaNombre ASC`
    );

    const csv = toCsv(
      ['Apellido', 'Nombre', 'DNI', 'Fecha Nac.', 'Teléfono', 'Mail', 'Carnet', 'Estado'],
      rows.map((r) => [r.apellido, r.nombre, r.dni, r.fnac, r.tel, r.mail, r.carnet, r.estado])
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="personas_atsc.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}

export async function importPersonas(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
    let inserted = 0;
    let skipped = 0;

    await conn.beginTransaction();
    for (const r of rows) {
      const apellido = String(r.apellido || '').trim();
      const nombre = String(r.nombre || '').trim();
      const dni = Number(r.documento || 0);
      if (!apellido || !nombre) {
        skipped += 1;
        continue;
      }
      if (dni > 0) {
        const [dup] = await conn.query(
          'SELECT PersonaId FROM persona WHERE PersonaDocumento = ? LIMIT 1',
          [dni]
        );
        if (dup.length > 0) {
          skipped += 1;
          continue;
        }
      }
      await conn.query(
        `INSERT INTO persona (
          PersonaApellido, PersonaNombre, PersonaCompleto, PersonaFNac,
          PersonaDomicilio, PersonaLocalidad, PersonaGrupo, PersonaObraSocial,
          PersonaTelefono, PersonaTelefono1, PersonaTelefono2,
          PersonaDocumento, PersonaEstado, PersonaNroCarnet, PersonaCarnet
        ) VALUES (?, ?, ?, ?, '', '', ?, ?, ?, ?, ?, ?, 1, 0, 0)`,
        [
          apellido,
          nombre,
          `${apellido}, ${nombre}`,
          r.fechaNac || '1900-01-01',
          String(r.grupo || '').slice(0, 5),
          String(r.obraSocial || '').slice(0, 40),
          String(r.telefono || '').slice(0, 15),
          String(r.telefono1 || '').slice(0, 15),
          String(r.telefono2 || '').slice(0, 15),
          dni,
        ]
      );
      inserted += 1;
    }
    await conn.commit();
    res.json({ inserted, skipped });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}

export async function importPartidos(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const torneoId = Number(req.body.torneoId);
    const rows = Array.isArray(req.body.rows) ? req.body.rows : [];
    if (!torneoId) return res.status(400).json({ error: 'torneoId requerido' });

    const [equipos] = await conn.query('SELECT EquipoId, UPPER(TRIM(EquipoNombre)) AS nombre FROM equipo');
    const eqMap = new Map(equipos.map((e) => [e.nombre, e.EquipoId]));

    let inserted = 0;
    let skipped = 0;
    await conn.beginTransaction();
    for (const r of rows) {
      const localId = eqMap.get(String(r.local || '').trim().toUpperCase());
      const visitId = eqMap.get(String(r.visitante || '').trim().toUpperCase());
      if (!localId || !visitId) {
        skipped += 1;
        continue;
      }
      await conn.query(
        `INSERT INTO partido (
          PartidoFecha, PartidoFechaNro, TorneoId,
          EquipoIdLocal, PartidoLocal, EquipoIdVisitante, PartidoVisitante, PartidoCerrado
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
        [
          r.fecha || new Date().toISOString().slice(0, 16).replace('T', ' '),
          Number(r.fechaNro || 1),
          torneoId,
          localId,
          Number(r.golesLocal || 0),
          visitId,
          Number(r.golesVisitante || 0),
        ]
      );
      inserted += 1;
    }
    await conn.commit();
    res.json({ inserted, skipped });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
}
