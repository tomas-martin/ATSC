import pool from '../config/db.js';

function mapCategoria(r) {
  return {
    id: r.CategoriaId,
    nombre: String(r.CategoriaNombre || '').trim(),
    dtId: Number(r.CategoriaDT || 0),
    acId: Number(r.CategoriaAC || 0),
    pfId: Number(r.CategoriaPF || 0),
    dlId: Number(r.CategoriaDL || 0),
    clase: String(r.CategoriaClase || '').trim(),
    hasta: String(r.CategoriaHasta || '').trim(),
    estado: Number(r.CategoriaEstado ?? 1),
    fecha: r.CategoriaFecha ? String(r.CategoriaFecha).slice(0, 10) : '',
    detalle: String(r.CategoriaDetalle || '').trim(),
    club: String(r.CategoriaClub || '').trim(),
    torneo: String(r.CategoriaTorneo || '').trim(),
    tipoCategoriaId: Number(r.TipoCategoriaId || 0),
    tipoCategoriaNombre: String(r.TipoCategoriaNombre || '').trim(),
    fefusa: Number(r.CategoriaFEFUSA ?? 0),
    letra: r.CategoriaLetra !== null && r.CategoriaLetra !== undefined ? Number(r.CategoriaLetra) : null,
  };
}

class CategoriasModel {
  static async list({ search = '', tipoCategoriaId = '', estado = '' }) {
    const where = [];
    const params = [];

    const term = search.trim();
    if (term) {
      where.push('(c.CategoriaNombre LIKE ? OR c.CategoriaDetalle LIKE ? OR c.CategoriaTorneo LIKE ?)');
      params.push(`%${term}%`, `%${term}%`, `%${term}%`);
    }
    if (tipoCategoriaId !== '' && tipoCategoriaId !== 'all') {
      where.push('c.TipoCategoriaId = ?');
      params.push(Number(tipoCategoriaId));
    }
    if (estado !== '' && estado !== 'all') {
      where.push('c.CategoriaEstado = ?');
      params.push(Number(estado));
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    const [rows] = await pool.query(
      `SELECT c.*, tc.TipoCategoriaNombre
       FROM categoria c
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = c.TipoCategoriaId
       ${whereSql}
       ORDER BY c.CategoriaId DESC`,
      params
    );
    return rows.map(mapCategoria);
  }

  static async getById(id) {
    const [rows] = await pool.query(
      `SELECT c.*, tc.TipoCategoriaNombre
       FROM categoria c
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = c.TipoCategoriaId
       WHERE c.CategoriaId = ?`,
      [id]
    );
    if (!rows[0]) return null;

    const [jugadores] = await pool.query(
      `SELECT cj.PersonaId AS personaId, cj.PuestoId AS puestoId, cj.JugadorOrigen AS jugadorOrigen,
              TRIM(p.PersonaApellido) AS apellido, TRIM(p.PersonaNombre) AS nombre,
              p.PersonaDocumento AS documento, p.PersonaFNac AS fechaNac,
              p.PersonaNroCarnet AS nroCarnet, TRIM(pu.PuestoNombre) AS puestoNombre
       FROM categoriajugador cj
       INNER JOIN persona p ON p.PersonaId = cj.PersonaId
       LEFT JOIN puesto pu ON pu.PuestoId = cj.PuestoId
       WHERE cj.CategoriaId = ?
       ORDER BY p.PersonaApellido ASC, p.PersonaNombre ASC`,
      [id]
    );

    return {
      ...mapCategoria(rows[0]),
      jugadores: jugadores.map((j) => ({
        ...j,
        fechaNac: j.fechaNac ? String(j.fechaNac).slice(0, 10) : '',
      })),
    };
  }

  static async create(d) {
    const [res] = await pool.query(
      `INSERT INTO categoria (
        CategoriaNombre, CategoriaDT, CategoriaAC, CategoriaPF, CategoriaClase,
        CategoriaEstado, CategoriaFecha, CategoriaHasta, CategoriaDetalle, CategoriaDL,
        CategoriaClub, CategoriaTorneo, TipoCategoriaId, CategoriaFEFUSA, CategoriaLetra
      ) VALUES (?, ?, ?, ?, ?, ?, COALESCE(NULLIF(?, ''), CURDATE()), ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        d.nombre,
        d.dtId ?? 0,
        d.acId ?? 0,
        d.pfId ?? 0,
        d.clase ?? '',
        d.estado ?? 1,
        d.fecha ?? '',
        d.hasta ?? '',
        d.detalle ?? '',
        d.dlId ?? 0,
        d.club ?? 'ANDES TALLERES',
        d.torneo ?? '',
        d.tipoCategoriaId,
        d.fefusa ?? 0,
        d.letra ?? null,
      ]
    );
    return this.getById(res.insertId);
  }

  static async update(id, d) {
    const [res] = await pool.query(
      `UPDATE categoria SET
        CategoriaNombre = ?, CategoriaDT = ?, CategoriaAC = ?, CategoriaPF = ?,
        CategoriaClase = ?, CategoriaEstado = ?, CategoriaHasta = ?, CategoriaDetalle = ?,
        CategoriaDL = ?, CategoriaClub = ?, CategoriaTorneo = ?, TipoCategoriaId = ?,
        CategoriaFEFUSA = ?, CategoriaLetra = ?
      WHERE CategoriaId = ?`,
      [
        d.nombre,
        d.dtId ?? 0,
        d.acId ?? 0,
        d.pfId ?? 0,
        d.clase ?? '',
        d.estado ?? 1,
        d.hasta ?? '',
        d.detalle ?? '',
        d.dlId ?? 0,
        d.club ?? 'ANDES TALLERES',
        d.torneo ?? '',
        d.tipoCategoriaId,
        d.fefusa ?? 0,
        d.letra ?? null,
        id,
      ]
    );
    if (res.affectedRows === 0) {
      const err = new Error('Categoría no encontrada');
      err.statusCode = 404;
      throw err;
    }
    return this.getById(id);
  }

  static async delete(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM categoriajugador WHERE CategoriaId = ?', [id]);
      const [res] = await conn.query('DELETE FROM categoria WHERE CategoriaId = ?', [id]);
      await conn.commit();
      if (res.affectedRows === 0) {
        const err = new Error('Categoría no encontrada');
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

  static async addJugador(categoriaId, { personaId, puestoId = null, jugadorOrigen = 0 }) {
    await pool.query(
      `INSERT INTO categoriajugador (CategoriaId, PersonaId, PuestoId, JugadorOrigen)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE PuestoId = VALUES(PuestoId), JugadorOrigen = VALUES(JugadorOrigen)`,
      [categoriaId, personaId, puestoId, jugadorOrigen]
    );
    return this.getById(categoriaId);
  }

  static async removeJugador(categoriaId, personaId) {
    await pool.query(
      'DELETE FROM categoriajugador WHERE CategoriaId = ? AND PersonaId = ?',
      [categoriaId, personaId]
    );
    return this.getById(categoriaId);
  }

  static async getCandidatos(categoriaId, search = '') {
    const term = search.trim();
    const params = [categoriaId];
    let searchSql = '';
    if (term) {
      searchSql =
        'AND (p.PersonaApellido LIKE ? OR p.PersonaNombre LIKE ? OR CAST(p.PersonaDocumento AS CHAR) LIKE ?)';
      params.push(`%${term}%`, `%${term}%`, `%${term}%`);
    }
    const [rows] = await pool.query(
      `SELECT p.PersonaId AS id, TRIM(p.PersonaApellido) AS apellido, TRIM(p.PersonaNombre) AS nombre,
              p.PersonaDocumento AS documento, YEAR(p.PersonaFNac) AS clase
       FROM persona p
       WHERE p.PersonaEstado = 1
         AND NOT EXISTS (
           SELECT 1 FROM categoriajugador cj WHERE cj.CategoriaId = ? AND cj.PersonaId = p.PersonaId
         )
         ${searchSql}
       ORDER BY p.PersonaApellido ASC, p.PersonaNombre ASC
       LIMIT 40`,
      params
    );
    return rows;
  }
}

export default CategoriasModel;
