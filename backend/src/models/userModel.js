import bcrypt from 'bcryptjs';
import pool from '../config/db.js';
import { deriveRole, sanitizeUser } from '../utils/authHelpers.js';

class UserModel {
  static async getAll(search = '') {
    const term = search.trim();
    const sql = term
      ? `SELECT u.Usuario, u.UsuarioNombre, u.UsuarioDetalle, u.UsuarioTipo, u.UsuarioSubComision,
                ua.Rol, ua.Activo
         FROM usuario u
         LEFT JOIN usuario_auth ua ON ua.Usuario = u.Usuario
         WHERE u.UsuarioNombre LIKE ? OR u.UsuarioDetalle LIKE ?
         ORDER BY u.UsuarioNombre ASC`
      : `SELECT u.Usuario, u.UsuarioNombre, u.UsuarioDetalle, u.UsuarioTipo, u.UsuarioSubComision,
                ua.Rol, ua.Activo
         FROM usuario u
         LEFT JOIN usuario_auth ua ON ua.Usuario = u.Usuario
         ORDER BY u.UsuarioNombre ASC`;
    const params = term ? [`%${term}%`, `%${term}%`] : [];
    const [rows] = await pool.query(sql, params);
    return rows.map(sanitizeUser);
  }

  static async getById(id) {
    const [rows] = await pool.query(
      `SELECT u.Usuario, u.UsuarioNombre, u.UsuarioDetalle, u.UsuarioTipo, u.UsuarioSubComision,
              ua.Rol, ua.Activo
       FROM usuario u
       LEFT JOIN usuario_auth ua ON ua.Usuario = u.Usuario
       WHERE u.Usuario = ?`,
      [id]
    );
    return sanitizeUser(rows[0]);
  }

  static async create({ nombre, detalle, password, tipo = 0, subComision = false, activo = true }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const normalizedName = nombre.trim().toUpperCase();
      const [existing] = await conn.query(
        'SELECT Usuario FROM usuario WHERE UPPER(TRIM(UsuarioNombre)) = ? LIMIT 1',
        [normalizedName]
      );
      if (existing.length > 0) {
        const err = new Error('Ya existe un usuario con ese nombre');
        err.statusCode = 409;
        throw err;
      }

      const subInt = subComision ? 1 : 0;
      const rol = deriveRole({ UsuarioTipo: tipo, UsuarioSubComision: subInt, UsuarioNombre: normalizedName });
      const hash = await bcrypt.hash(password, 10);

      // UsuarioPass es NOT NULL en esquema legacy; guardamos marcador '*' y el hash real en usuario_auth
      const [result] = await conn.query(
        `INSERT INTO usuario (UsuarioNombre, UsuarioDetalle, UsuarioPass, UsuarioTipo, UsuarioSubComision)
         VALUES (?, ?, '*', ?, ?)`,
        [normalizedName, detalle.trim(), tipo, subInt]
      );

      await conn.query(
        `INSERT INTO usuario_auth (Usuario, PassHash, Rol, Activo) VALUES (?, ?, ?, ?)`,
        [result.insertId, hash, rol, activo ? 1 : 0]
      );

      await conn.commit();
      return this.getById(result.insertId);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async update(id, { nombre, detalle, password, tipo, subComision, activo }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const existing = await this.getById(id);
      if (!existing) {
        const err = new Error('Usuario no encontrado');
        err.statusCode = 404;
        throw err;
      }

      const nextNombre = (nombre ?? existing.nombre).trim().toUpperCase();
      const nextDetalle = (detalle ?? existing.detalle).trim();
      const nextTipo = tipo !== undefined ? Number(tipo) : existing.tipo;
      const nextSub = subComision !== undefined ? (subComision ? 1 : 0) : (existing.subComision ? 1 : 0);
      const nextActivo = activo !== undefined ? (activo ? 1 : 0) : (existing.activo ? 1 : 0);
      const nextRol = deriveRole({
        UsuarioTipo: nextTipo,
        UsuarioSubComision: nextSub,
        UsuarioNombre: nextNombre,
      });

      await conn.query(
        `UPDATE usuario
         SET UsuarioNombre = ?, UsuarioDetalle = ?, UsuarioTipo = ?, UsuarioSubComision = ?
         WHERE Usuario = ?`,
        [nextNombre, nextDetalle, nextTipo, nextSub, id]
      );

      if (password && password.length >= 6) {
        const hash = await bcrypt.hash(password, 10);
        await conn.query(
          `INSERT INTO usuario_auth (Usuario, PassHash, Rol, Activo)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE PassHash = VALUES(PassHash), Rol = VALUES(Rol), Activo = VALUES(Activo)`,
          [id, hash, nextRol, nextActivo]
        );
      } else {
        await conn.query(
          `INSERT INTO usuario_auth (Usuario, Rol, Activo)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE Rol = VALUES(Rol), Activo = VALUES(Activo)`,
          [id, nextRol, nextActivo]
        );
      }

      await conn.commit();
      return this.getById(id);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async delete(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM usuario_auth WHERE Usuario = ?', [id]);
      const [result] = await conn.query('DELETE FROM usuario WHERE Usuario = ?', [id]);
      await conn.commit();
      if (result.affectedRows === 0) {
        const err = new Error('Usuario no encontrado');
        err.statusCode = 404;
        throw err;
      }
      return { ok: true, message: 'Usuario eliminado correctamente' };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
}

export default UserModel;
