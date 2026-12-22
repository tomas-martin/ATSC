import pool from '../config/db.js';

function mapPersonaRow(r) {
  return {
    id: r.PersonaId,
    apellido: String(r.PersonaApellido || '').trim(),
    nombre: String(r.PersonaNombre || '').trim(),
    completo: String(r.PersonaCompleto || '').trim(),
    fechaNac: r.PersonaFNac ? String(r.PersonaFNac).slice(0, 10) : '',
    domicilio: String(r.PersonaDomicilio || '').trim(),
    localidad: String(r.PersonaLocalidad || '').trim(),
    grupo: String(r.PersonaGrupo || '').trim(),
    obraSocial: String(r.PersonaObraSocial || '').trim(),
    telefono: String(r.PersonaTelefono || '').trim(),
    telefono1: String(r.PersonaTelefono1 || '').trim(),
    telefono2: String(r.PersonaTelefono2 || '').trim(),
    documento: Number(r.PersonaDocumento || 0),
    estado: Number(r.PersonaEstado ?? 1),
    nroCarnet: Number(r.PersonaNroCarnet || 0),
    carnet: Number(r.PersonaCarnet || 0),
    asistencia: Number(r.PersonaAsistencia ?? 0),
    mail: String(r.PersonaMail || '').trim(),
    mail2: String(r.PersonaMail2 || '').trim(),
    nSocio: r.PersonaNSocio !== null && r.PersonaNSocio !== undefined ? Number(r.PersonaNSocio) : null,
    tieneFoto: Boolean(r.tieneFoto),
  };
}

class PersonasModel {
  static async list({ search = '', estado = '', tipoPersonaId = '', page = 1, limit = 25 }) {
    const safeLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);
    const safePage = Math.max(Number(page) || 1, 1);
    const offset = (safePage - 1) * safeLimit;

    const where = [];
    const params = [];

    const term = search.trim();
    if (term) {
      where.push(
        '(p.PersonaApellido LIKE ? OR p.PersonaNombre LIKE ? OR p.PersonaCompleto LIKE ? OR CAST(p.PersonaDocumento AS CHAR) LIKE ?)'
      );
      params.push(`%${term}%`, `%${term}%`, `%${term}%`, `%${term}%`);
    }

    if (estado !== '' && estado !== 'all') {
      where.push('p.PersonaEstado = ?');
      params.push(Number(estado));
    }

    if (tipoPersonaId !== '' && tipoPersonaId !== 'all') {
      where.push(
        'EXISTS (SELECT 1 FROM personalevel1 pl1 WHERE pl1.PersonaId = p.PersonaId AND pl1.TipoPersonaId = ?)'
      );
      params.push(Number(tipoPersonaId));
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM persona p ${whereSql}`,
      params
    );

    const [rows] = await pool.query(
      `SELECT p.PersonaId, p.PersonaApellido, p.PersonaNombre, p.PersonaCompleto,
              p.PersonaFNac, p.PersonaDomicilio, p.PersonaLocalidad, p.PersonaGrupo,
              p.PersonaObraSocial, p.PersonaTelefono, p.PersonaTelefono1, p.PersonaTelefono2,
              p.PersonaDocumento, p.PersonaEstado, p.PersonaNroCarnet, p.PersonaCarnet,
              p.PersonaAsistencia, p.PersonaMail, p.PersonaMail2, p.PersonaNSocio,
              (OCTET_LENGTH(p.PersonaFoto) > 0) AS tieneFoto
       FROM persona p
       ${whereSql}
       ORDER BY p.PersonaApellido ASC, p.PersonaNombre ASC
       LIMIT ? OFFSET ?`,
      [...params, safeLimit, offset]
    );

    return {
      items: rows.map(mapPersonaRow),
      total,
      page: safePage,
      limit: safeLimit,
    };
  }

  static async getById(id) {
    const [rows] = await pool.query(
      `SELECT p.PersonaId, p.PersonaApellido, p.PersonaNombre, p.PersonaCompleto,
              p.PersonaFNac, p.PersonaDomicilio, p.PersonaLocalidad, p.PersonaGrupo,
              p.PersonaObraSocial, p.PersonaTelefono, p.PersonaTelefono1, p.PersonaTelefono2,
              p.PersonaDocumento, p.PersonaEstado, p.PersonaNroCarnet, p.PersonaCarnet,
              p.PersonaAsistencia, p.PersonaMail, p.PersonaMail2, p.PersonaNSocio,
              (OCTET_LENGTH(p.PersonaFoto) > 0) AS tieneFoto
       FROM persona p
       WHERE p.PersonaId = ?`,
      [id]
    );
    if (!rows[0]) return null;

    const [roles] = await pool.query(
      `SELECT pl1.TipoPersonaId AS id, TRIM(tp.TipoPersonaNombre) AS nombre
       FROM personalevel1 pl1
       INNER JOIN tipopersona tp ON tp.TipoPersonaId = pl1.TipoPersonaId
       WHERE pl1.PersonaId = ?
       ORDER BY pl1.TipoPersonaId ASC`,
      [id]
    );

    const [habilitaciones] = await pool.query(
      `SELECT HabilitadoFecha AS anio, Foto_Perfil AS fotoPerfil,
              Foto_DNI_Frente AS fotoDniFrente, Foto_DNI_Dorso AS fotoDniDorso,
              Pago_Derecho AS pagoDerecho, Pago_Carnet AS pagoCarnet, Ficha_Medica AS fichaMedica
       FROM personalevel2
       WHERE PersonaId = ?
       ORDER BY HabilitadoFecha DESC`,
      [id]
    );

    return {
      ...mapPersonaRow(rows[0]),
      roles,
      habilitaciones: habilitaciones.map((h) => ({
        anio: h.anio,
        fotoPerfil: Boolean(h.fotoPerfil),
        fotoDniFrente: Boolean(h.fotoDniFrente),
        fotoDniDorso: Boolean(h.fotoDniDorso),
        pagoDerecho: Boolean(h.pagoDerecho),
        pagoCarnet: Boolean(h.pagoCarnet),
        fichaMedica: Boolean(h.fichaMedica),
      })),
    };
  }

  static async create(data) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      if (data.documento > 0) {
        const [dup] = await conn.query(
          'SELECT PersonaId FROM persona WHERE PersonaDocumento = ? LIMIT 1',
          [data.documento]
        );
        if (dup.length > 0) {
          const err = new Error('Ya existe una persona con ese Nº de DNI');
          err.statusCode = 409;
          throw err;
        }
      }

      const completo = `${data.apellido.trim()}, ${data.nombre.trim()}`;
      const [res] = await conn.query(
        `INSERT INTO persona (
          PersonaApellido, PersonaNombre, PersonaCompleto, PersonaFNac,
          PersonaDomicilio, PersonaLocalidad, PersonaGrupo, PersonaObraSocial,
          PersonaTelefono, PersonaTelefono1, PersonaTelefono2,
          PersonaDocumento, PersonaEstado, PersonaNroCarnet, PersonaCarnet,
          PersonaAsistencia, PersonaMail, PersonaMail2, PersonaNSocio
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          data.apellido.trim(),
          data.nombre.trim(),
          completo,
          data.fechaNac || '1900-01-01',
          data.domicilio || '',
          data.localidad || '',
          data.grupo || '',
          data.obraSocial || '',
          data.telefono || '',
          data.telefono1 || '',
          data.telefono2 || '',
          data.documento,
          data.estado ?? 1,
          data.nroCarnet ?? 0,
          data.carnet ?? 0,
          data.asistencia ?? 1,
          data.mail || '',
          data.mail2 || '',
          data.nSocio ?? null,
        ]
      );

      const personaId = res.insertId;
      for (const tipoId of data.rolesIds || []) {
        await conn.query(
          'INSERT IGNORE INTO personalevel1 (PersonaId, TipoPersonaId) VALUES (?, ?)',
          [personaId, tipoId]
        );
      }

      if (data.fechaNac) {
        const [, month, day] = data.fechaNac.split('-').map(Number);
        if (month && day) {
          await conn.query(
            'INSERT INTO fnacimiento (PersonaId, FNacimientoDia, FNacimientoMes) VALUES (?, ?, ?)',
            [personaId, day, month]
          );
        }
      }

      await conn.commit();
      return this.getById(personaId);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async update(id, data) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      if (data.documento > 0) {
        const [dup] = await conn.query(
          'SELECT PersonaId FROM persona WHERE PersonaDocumento = ? AND PersonaId <> ? LIMIT 1',
          [data.documento, id]
        );
        if (dup.length > 0) {
          const err = new Error('Ya existe otra persona con ese Nº de DNI');
          err.statusCode = 409;
          throw err;
        }
      }

      const completo = `${data.apellido.trim()}, ${data.nombre.trim()}`;
      const [res] = await conn.query(
        `UPDATE persona SET
          PersonaApellido = ?, PersonaNombre = ?, PersonaCompleto = ?, PersonaFNac = ?,
          PersonaDomicilio = ?, PersonaLocalidad = ?, PersonaGrupo = ?, PersonaObraSocial = ?,
          PersonaTelefono = ?, PersonaTelefono1 = ?, PersonaTelefono2 = ?,
          PersonaDocumento = ?, PersonaEstado = ?, PersonaNroCarnet = ?, PersonaCarnet = ?,
          PersonaAsistencia = ?, PersonaMail = ?, PersonaMail2 = ?, PersonaNSocio = ?
        WHERE PersonaId = ?`,
        [
          data.apellido.trim(),
          data.nombre.trim(),
          completo,
          data.fechaNac || '1900-01-01',
          data.domicilio || '',
          data.localidad || '',
          data.grupo || '',
          data.obraSocial || '',
          data.telefono || '',
          data.telefono1 || '',
          data.telefono2 || '',
          data.documento,
          data.estado ?? 1,
          data.nroCarnet ?? 0,
          data.carnet ?? 0,
          data.asistencia ?? 1,
          data.mail || '',
          data.mail2 || '',
          data.nSocio ?? null,
          id,
        ]
      );

      if (res.affectedRows === 0) {
        const err = new Error('Persona no encontrada');
        err.statusCode = 404;
        throw err;
      }

      if (Array.isArray(data.rolesIds)) {
        await conn.query('DELETE FROM personalevel1 WHERE PersonaId = ?', [id]);
        for (const tipoId of data.rolesIds) {
          await conn.query(
            'INSERT IGNORE INTO personalevel1 (PersonaId, TipoPersonaId) VALUES (?, ?)',
            [id, tipoId]
          );
        }
      }

      if (data.fechaNac) {
        const [, month, day] = data.fechaNac.split('-').map(Number);
        if (month && day) {
          await conn.query('DELETE FROM fnacimiento WHERE PersonaId = ?', [id]);
          await conn.query(
            'INSERT INTO fnacimiento (PersonaId, FNacimientoDia, FNacimientoMes) VALUES (?, ?, ?)',
            [id, day, month]
          );
        }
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
      await conn.query('DELETE FROM personalevel1 WHERE PersonaId = ?', [id]);
      await conn.query('DELETE FROM personalevel2 WHERE PersonaId = ?', [id]);
      await conn.query('DELETE FROM fnacimiento WHERE PersonaId = ?', [id]);
      const [res] = await conn.query('DELETE FROM persona WHERE PersonaId = ?', [id]);
      await conn.commit();
      if (res.affectedRows === 0) {
        const err = new Error('Persona no encontrada');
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

  static async upsertHabilitacion(personaId, h) {
    await pool.query(
      `INSERT INTO personalevel2 (
        PersonaId, HabilitadoFecha, Foto_Perfil, Foto_DNI_Frente, Foto_DNI_Dorso,
        Pago_Derecho, Pago_Carnet, Ficha_Medica
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        Foto_Perfil = VALUES(Foto_Perfil),
        Foto_DNI_Frente = VALUES(Foto_DNI_Frente),
        Foto_DNI_Dorso = VALUES(Foto_DNI_Dorso),
        Pago_Derecho = VALUES(Pago_Derecho),
        Pago_Carnet = VALUES(Pago_Carnet),
        Ficha_Medica = VALUES(Ficha_Medica)`,
      [
        personaId,
        h.anio,
        h.fotoPerfil ? 1 : 0,
        h.fotoDniFrente ? 1 : 0,
        h.fotoDniDorso ? 1 : 0,
        h.pagoDerecho ? 1 : 0,
        h.pagoCarnet ? 1 : 0,
        h.fichaMedica ? 1 : 0,
      ]
    );
    return this.getById(personaId);
  }

  static async deleteHabilitacion(personaId, anio) {
    await pool.query('DELETE FROM personalevel2 WHERE PersonaId = ? AND HabilitadoFecha = ?', [
      personaId,
      anio,
    ]);
    return this.getById(personaId);
  }

  static async getFoto(id) {
    const [rows] = await pool.query(
      'SELECT PersonaFoto, PersonaFotoExtension FROM persona WHERE PersonaId = ?',
      [id]
    );
    if (!rows[0] || !rows[0].PersonaFoto || rows[0].PersonaFoto.length === 0) {
      return null;
    }
    return {
      buffer: rows[0].PersonaFoto,
      extension: String(rows[0].PersonaFotoExtension || 'jpeg').trim().toLowerCase(),
    };
  }

  static async updateFoto(id, buffer, originalName = 'foto.jpg') {
    const parts = originalName.split('.');
    const ext = parts.length > 1 ? parts.pop().toLowerCase().slice(0, 20) : 'jpeg';
    const name = originalName.slice(0, 100);
    await pool.query(
      'UPDATE persona SET PersonaFoto = ?, PersonaFotoNombre = ?, PersonaFotoExtension = ? WHERE PersonaId = ?',
      [buffer, name, ext, id]
    );
    return { ok: true };
  }

  static async deleteFoto(id) {
    await pool.query(
      "UPDATE persona SET PersonaFoto = NULL, PersonaFotoNombre = '', PersonaFotoExtension = '' WHERE PersonaId = ?",
      [id]
    );
    return { ok: true };
  }
}

export default PersonasModel;
