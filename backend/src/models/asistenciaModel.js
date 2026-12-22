import pool from '../config/db.js';

class AsistenciaModel {
  static async list({ tipoCategoriaId = '', desde = '', hasta = '' }) {
    const where = [];
    const params = [];

    if (tipoCategoriaId !== '' && tipoCategoriaId !== 'all') {
      where.push('a.TipoCategoriaId = ?');
      params.push(Number(tipoCategoriaId));
    }
    if (desde) {
      where.push('a.AsistenciaFecha >= ?');
      params.push(desde);
    }
    if (hasta) {
      where.push('a.AsistenciaFecha <= ?');
      params.push(hasta);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT a.AsistenciaId AS id,
              DATE_FORMAT(a.AsistenciaFecha, '%Y-%m-%d') AS fecha,
              TRIM(a.AsistenciaHoraInicio) AS horaInicio,
              TRIM(a.AsistenciaHoraFin) AS horaFin,
              a.TipoCategoriaId AS tipoCategoriaId,
              TRIM(tc.TipoCategoriaNombre) AS tipoCategoriaNombre,
              a.AsistenciaDT AS dtId, a.AsistenciaAC AS acId, a.AsistenciaPF AS pfId,
              (SELECT COUNT(*) FROM asistencialevel1 al WHERE al.AsistenciaId = a.AsistenciaId) AS cantJugadores
       FROM asistencia a
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = a.TipoCategoriaId
       ${whereSql}
       ORDER BY a.AsistenciaFecha DESC, a.AsistenciaId DESC`,
      params
    );
    return rows;
  }

  static async getById(id) {
    const [[row]] = await pool.query(
      `SELECT a.AsistenciaId AS id,
              DATE_FORMAT(a.AsistenciaFecha, '%Y-%m-%d') AS fecha,
              TRIM(a.AsistenciaHoraInicio) AS horaInicio,
              TRIM(a.AsistenciaHoraFin) AS horaFin,
              a.TipoCategoriaId AS tipoCategoriaId,
              TRIM(tc.TipoCategoriaNombre) AS tipoCategoriaNombre,
              a.AsistenciaDT AS dtId, a.AsistenciaAC AS acId, a.AsistenciaPF AS pfId
       FROM asistencia a
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = a.TipoCategoriaId
       WHERE a.AsistenciaId = ?`,
      [id]
    );
    if (!row) return null;

    const [jugadores] = await pool.query(
      `SELECT al.PersonaId AS personaId,
              TRIM(p.PersonaApellido) AS apellido,
              TRIM(p.PersonaNombre) AS nombre,
              p.PersonaDocumento AS documento
       FROM asistencialevel1 al
       INNER JOIN persona p ON p.PersonaId = al.PersonaId
       WHERE al.AsistenciaId = ?
       ORDER BY p.PersonaApellido ASC, p.PersonaNombre ASC`,
      [id]
    );

    return { ...row, jugadores };
  }

  static async create(d, usuarioId) {
    if (d.tipoCategoriaId >= 6 && d.tipoCategoriaId <= 10) {
      const err = new Error('Categoría no válida para asistencia');
      err.statusCode = 400;
      throw err;
    }
    const [res] = await pool.query(
      `INSERT INTO asistencia (
        AsistenciaDT, AsistenciaAC, AsistenciaPF, TipoCategoriaId,
        AsistenciaFecha, AsistenciaHoraInicio, AsistenciaHoraFin, Usuario
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.dtId ?? 0,
        d.acId ?? 0,
        d.pfId ?? 0,
        d.tipoCategoriaId,
        d.fecha,
        d.horaInicio || '',
        d.horaFin || '',
        usuarioId || null,
      ]
    );
    return this.getById(res.insertId);
  }

  static async update(id, d) {
    if (d.tipoCategoriaId >= 6 && d.tipoCategoriaId <= 10) {
      const err = new Error('Categoría no válida para asistencia');
      err.statusCode = 400;
      throw err;
    }
    const [res] = await pool.query(
      `UPDATE asistencia SET
        AsistenciaDT = ?, AsistenciaAC = ?, AsistenciaPF = ?, TipoCategoriaId = ?,
        AsistenciaFecha = ?, AsistenciaHoraInicio = ?, AsistenciaHoraFin = ?
       WHERE AsistenciaId = ?`,
      [
        d.dtId ?? 0,
        d.acId ?? 0,
        d.pfId ?? 0,
        d.tipoCategoriaId,
        d.fecha,
        d.horaInicio || '',
        d.horaFin || '',
        id,
      ]
    );
    if (res.affectedRows === 0) {
      const err = new Error('Planilla de asistencia no encontrada');
      err.statusCode = 404;
      throw err;
    }
    return this.getById(id);
  }

  static async delete(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM asistencialevel1 WHERE AsistenciaId = ?', [id]);
      const [res] = await conn.query('DELETE FROM asistencia WHERE AsistenciaId = ?', [id]);
      await conn.commit();
      if (res.affectedRows === 0) {
        const err = new Error('Planilla de asistencia no encontrada');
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

  static async addJugador(asistenciaId, personaId) {
    await pool.query(
      'INSERT IGNORE INTO asistencialevel1 (AsistenciaId, PersonaId) VALUES (?, ?)',
      [asistenciaId, personaId]
    );
    return this.getById(asistenciaId);
  }

  static async removeJugador(asistenciaId, personaId) {
    await pool.query(
      'DELETE FROM asistencialevel1 WHERE AsistenciaId = ? AND PersonaId = ?',
      [asistenciaId, personaId]
    );
    return this.getById(asistenciaId);
  }

  static async getReporteMensual({ anio, tipoCategoriaId = '' }) {
    const year = Number(anio) || new Date().getFullYear();
    const params = [year];
    let catSql = '';
    if (tipoCategoriaId !== '' && tipoCategoriaId !== 'all') {
      catSql = 'AND a.TipoCategoriaId = ?';
      params.push(Number(tipoCategoriaId));
    }

    const [rows] = await pool.query(
      `SELECT al.PersonaId AS personaId,
              TRIM(p.PersonaApellido) AS apellido,
              TRIM(p.PersonaNombre) AS nombre,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 1 THEN 1 ELSE 0 END) AS m01,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 2 THEN 1 ELSE 0 END) AS m02,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 3 THEN 1 ELSE 0 END) AS m03,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 4 THEN 1 ELSE 0 END) AS m04,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 5 THEN 1 ELSE 0 END) AS m05,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 6 THEN 1 ELSE 0 END) AS m06,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 7 THEN 1 ELSE 0 END) AS m07,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 8 THEN 1 ELSE 0 END) AS m08,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 9 THEN 1 ELSE 0 END) AS m09,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 10 THEN 1 ELSE 0 END) AS m10,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 11 THEN 1 ELSE 0 END) AS m11,
              SUM(CASE WHEN MONTH(a.AsistenciaFecha) = 12 THEN 1 ELSE 0 END) AS m12
       FROM asistencialevel1 al
       INNER JOIN asistencia a ON a.AsistenciaId = al.AsistenciaId
       INNER JOIN persona p ON p.PersonaId = al.PersonaId
       WHERE YEAR(a.AsistenciaFecha) = ? ${catSql}
       GROUP BY al.PersonaId, p.PersonaApellido, p.PersonaNombre
       ORDER BY p.PersonaApellido ASC, p.PersonaNombre ASC`,
      params
    );

    const [cuotas] = await pool.query(
      'SELECT PersonaId, CuotaMes FROM personacuota WHERE CuotaAnio = ?',
      [year]
    );
    const paidSet = new Set(cuotas.map((c) => `${c.PersonaId}-${c.CuotaMes}`));

    return rows.map((r) => {
      const meses = {};
      for (let m = 1; m <= 12; m++) {
        const key = `m${String(m).padStart(2, '0')}`;
        meses[m] = {
          asistencias: Number(r[key] || 0),
          pago: paidSet.has(`${r.personaId}-${m}`),
        };
      }
      return {
        personaId: r.personaId,
        apellido: r.apellido,
        nombre: r.nombre,
        meses,
      };
    });
  }
}

export default AsistenciaModel;
