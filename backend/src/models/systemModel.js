import pool from '../config/db.js';

class SystemModel {
  // Parametros
  static async getParametros() {
    const [rows] = await pool.query(
      'SELECT ParametrosId, ParametrosNombre, ParametrosValor, ParametrosHtml FROM parametros ORDER BY ParametrosId ASC'
    );
    return rows.map((r) => ({
      id: r.ParametrosId,
      nombre: String(r.ParametrosNombre || '').trim(),
      valor: String(r.ParametrosValor || '').trim(),
      html: r.ParametrosHtml || '',
    }));
  }

  static async createParametro({ nombre, valor, html = '' }) {
    const [result] = await pool.query(
      'INSERT INTO parametros (ParametrosNombre, ParametrosValor, ParametrosHtml) VALUES (?, ?, ?)',
      [nombre, valor, html]
    );
    return { id: result.insertId, nombre, valor, html };
  }

  static async updateParametro(id, { nombre, valor, html = '' }) {
    const [result] = await pool.query(
      'UPDATE parametros SET ParametrosNombre = ?, ParametrosValor = ?, ParametrosHtml = ? WHERE ParametrosId = ?',
      [nombre, valor, html, id]
    );
    if (result.affectedRows === 0) {
      const err = new Error('Parámetro no encontrado');
      err.statusCode = 404;
      throw err;
    }
    return { id: Number(id), nombre, valor, html };
  }

  static async deleteParametro(id) {
    const [result] = await pool.query('DELETE FROM parametros WHERE ParametrosId = ?', [id]);
    if (result.affectedRows === 0) {
      const err = new Error('Parámetro no encontrado');
      err.statusCode = 404;
      throw err;
    }
    return { ok: true };
  }

  // Mensajes
  static async getMensajes() {
    const [rows] = await pool.query(
      'SELECT MensajeId, MensajeLinea1, MensajeLinea2, MensajeLinea3 FROM mensaje ORDER BY MensajeId ASC'
    );
    return rows.map((r) => ({
      id: r.MensajeId,
      linea1: String(r.MensajeLinea1 || '').trim(),
      linea2: String(r.MensajeLinea2 || '').trim(),
      linea3: String(r.MensajeLinea3 || '').trim(),
    }));
  }

  static async createMensaje({ id, linea1, linea2, linea3 }) {
    await pool.query(
      'INSERT INTO mensaje (MensajeId, MensajeLinea1, MensajeLinea2, MensajeLinea3) VALUES (?, ?, ?, ?)',
      [id, linea1, linea2, linea3]
    );
    return { id: Number(id), linea1, linea2, linea3 };
  }

  static async updateMensaje(id, { linea1, linea2, linea3 }) {
    const [result] = await pool.query(
      'UPDATE mensaje SET MensajeLinea1 = ?, MensajeLinea2 = ?, MensajeLinea3 = ? WHERE MensajeId = ?',
      [linea1, linea2, linea3, id]
    );
    if (result.affectedRows === 0) {
      const err = new Error('Mensaje no encontrado');
      err.statusCode = 404;
      throw err;
    }
    return { id: Number(id), linea1, linea2, linea3 };
  }

  static async deleteMensaje(id) {
    const [result] = await pool.query('DELETE FROM mensaje WHERE MensajeId = ?', [id]);
    if (result.affectedRows === 0) {
      const err = new Error('Mensaje no encontrado');
      err.statusCode = 404;
      throw err;
    }
    return { ok: true };
  }

  // Observaciones (para Agenda)
  static async getObservaciones() {
    const [rows] = await pool.query(
      'SELECT ObservacionesId, ObservacionesFecha, ObservacionesTexto FROM observaciones ORDER BY ObservacionesFecha DESC, ObservacionesId DESC'
    );
    return rows.map((r) => ({
      id: r.ObservacionesId,
      fecha: r.ObservacionesFecha,
      texto: String(r.ObservacionesTexto || '').trim(),
    }));
  }

  static async createObservacion({ fecha, texto }) {
    const [result] = await pool.query(
      'INSERT INTO observaciones (ObservacionesFecha, ObservacionesTexto) VALUES (?, ?)',
      [fecha, texto]
    );
    return { id: result.insertId, fecha, texto };
  }

  static async updateObservacion(id, { fecha, texto }) {
    const [result] = await pool.query(
      'UPDATE observaciones SET ObservacionesFecha = ?, ObservacionesTexto = ? WHERE ObservacionesId = ?',
      [fecha, texto, id]
    );
    if (result.affectedRows === 0) {
      const err = new Error('Observación no encontrada');
      err.statusCode = 404;
      throw err;
    }
    return { id: Number(id), fecha, texto };
  }

  static async deleteObservacion(id) {
    const [result] = await pool.query('DELETE FROM observaciones WHERE ObservacionesId = ?', [id]);
    if (result.affectedRows === 0) {
      const err = new Error('Observación no encontrada');
      err.statusCode = 404;
      throw err;
    }
    return { ok: true };
  }

  // Logs de auditoría
  static async getLogs(limit = 100) {
    const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);
    const [rows] = await pool.query(
      `SELECT l.LogsId, l.Usuario, l.LogsFecha, l.LogsEvento,
              u.UsuarioNombre, u.UsuarioDetalle
       FROM logs l
       LEFT JOIN usuario u ON u.Usuario = l.Usuario
       ORDER BY l.LogsId DESC
       LIMIT ?`,
      [safeLimit]
    );
    return rows.map((r) => ({
      id: r.LogsId,
      usuarioId: r.Usuario,
      usuarioNombre: String(r.UsuarioNombre || '').trim(),
      usuarioDetalle: String(r.UsuarioDetalle || '').trim(),
      fecha: r.LogsFecha,
      evento: String(r.LogsEvento || '').trim(),
    }));
  }
}

export default SystemModel;
