import pool from '../config/db.js';

class ClubesModel {
  static async getAllClubes(search = '') {
    const term = search.trim();
    const sql = term
      ? `SELECT ClubId, ClubNombre, ClubDireccion FROM club
         WHERE ClubNombre LIKE ? OR ClubDireccion LIKE ?
         ORDER BY ClubNombre ASC`
      : `SELECT ClubId, ClubNombre, ClubDireccion FROM club ORDER BY ClubNombre ASC`;
    const params = term ? [`%${term}%`, `%${term}%`] : [];
    const [clubes] = await pool.query(sql, params);

    const [links] = await pool.query(
      `SELECT ce.ClubId, ce.EquipoId, ce.ClubEscudo, e.EquipoNombre
       FROM clubequipo ce
       INNER JOIN equipo e ON e.EquipoId = ce.EquipoId
       ORDER BY e.EquipoNombre ASC`
    );

    const byClub = new Map();
    for (const l of links) {
      if (!byClub.has(l.ClubId)) byClub.set(l.ClubId, []);
      byClub.get(l.ClubId).push({
        id: l.EquipoId,
        nombre: String(l.EquipoNombre || '').trim(),
        escudo: String(l.ClubEscudo || '').trim(),
      });
    }

    return clubes.map((c) => ({
      id: c.ClubId,
      nombre: String(c.ClubNombre || '').trim(),
      direccion: String(c.ClubDireccion || '').trim(),
      equipos: byClub.get(c.ClubId) || [],
    }));
  }

  static async getClubById(id) {
    const [rows] = await pool.query(
      'SELECT ClubId, ClubNombre, ClubDireccion FROM club WHERE ClubId = ?',
      [id]
    );
    if (!rows[0]) return null;
    const [equipos] = await pool.query(
      `SELECT ce.EquipoId, ce.ClubEscudo, e.EquipoNombre
       FROM clubequipo ce
       INNER JOIN equipo e ON e.EquipoId = ce.EquipoId
       WHERE ce.ClubId = ?
       ORDER BY e.EquipoNombre ASC`,
      [id]
    );
    return {
      id: rows[0].ClubId,
      nombre: String(rows[0].ClubNombre || '').trim(),
      direccion: String(rows[0].ClubDireccion || '').trim(),
      equipos: equipos.map((e) => ({
        id: e.EquipoId,
        nombre: String(e.EquipoNombre || '').trim(),
        escudo: String(e.ClubEscudo || '').trim(),
      })),
    };
  }

  static async createClub({ nombre, direccion = '', equiposIds = [] }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [res] = await conn.query(
        'INSERT INTO club (ClubNombre, ClubDireccion) VALUES (?, ?)',
        [nombre.trim(), direccion.trim()]
      );
      const clubId = res.insertId;
      for (const eqId of equiposIds) {
        await conn.query(
          'INSERT IGNORE INTO clubequipo (ClubId, EquipoId, ClubEscudo) VALUES (?, ?, ?)',
          [clubId, eqId, '']
        );
      }
      await conn.commit();
      return this.getClubById(clubId);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async updateClub(id, { nombre, direccion = '', equiposIds }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [res] = await conn.query(
        'UPDATE club SET ClubNombre = ?, ClubDireccion = ? WHERE ClubId = ?',
        [nombre.trim(), direccion.trim(), id]
      );
      if (res.affectedRows === 0) {
        const err = new Error('Club no encontrado');
        err.statusCode = 404;
        throw err;
      }
      if (Array.isArray(equiposIds)) {
        await conn.query('DELETE FROM clubequipo WHERE ClubId = ?', [id]);
        for (const eqId of equiposIds) {
          await conn.query(
            'INSERT IGNORE INTO clubequipo (ClubId, EquipoId, ClubEscudo) VALUES (?, ?, ?)',
            [id, eqId, '']
          );
        }
      }
      await conn.commit();
      return this.getClubById(id);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async deleteClub(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM clubequipo WHERE ClubId = ?', [id]);
      const [res] = await conn.query('DELETE FROM club WHERE ClubId = ?', [id]);
      await conn.commit();
      if (res.affectedRows === 0) {
        const err = new Error('Club no encontrado');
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

  static async getAllEquipos(search = '') {
    const term = search.trim();
    const sql = term
      ? 'SELECT EquipoId, EquipoNombre, EquipoCampeonato FROM equipo WHERE EquipoNombre LIKE ? ORDER BY EquipoNombre ASC'
      : 'SELECT EquipoId, EquipoNombre, EquipoCampeonato FROM equipo ORDER BY EquipoNombre ASC';
    const [rows] = await pool.query(sql, term ? [`%${term}%`] : []);
    return rows.map((r) => ({
      id: r.EquipoId,
      nombre: String(r.EquipoNombre || '').trim(),
      campeonato: r.EquipoCampeonato,
    }));
  }

  static async createEquipo({ nombre, campeonato = null }) {
    const [res] = await pool.query(
      'INSERT INTO equipo (EquipoNombre, EquipoCampeonato) VALUES (?, ?)',
      [nombre.trim(), campeonato]
    );
    return { id: res.insertId, nombre: nombre.trim(), campeonato };
  }

  static async updateEquipo(id, { nombre, campeonato = null }) {
    const [res] = await pool.query(
      'UPDATE equipo SET EquipoNombre = ?, EquipoCampeonato = ? WHERE EquipoId = ?',
      [nombre.trim(), campeonato, id]
    );
    if (res.affectedRows === 0) {
      const err = new Error('Equipo no encontrado');
      err.statusCode = 404;
      throw err;
    }
    return { id: Number(id), nombre: nombre.trim(), campeonato };
  }

  static async deleteEquipo(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM clubequipo WHERE EquipoId = ?', [id]);
      const [res] = await conn.query('DELETE FROM equipo WHERE EquipoId = ?', [id]);
      await conn.commit();
      if (res.affectedRows === 0) {
        const err = new Error('Equipo no encontrado');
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
}

export default ClubesModel;
