import pool from '../config/db.js';

class SubcomisionModel {
  // === PASES ===
  static async listPases() {
    const [rows] = await pool.query(
      `SELECT p.PaseId AS id, DATE_FORMAT(p.PaseFecha, '%Y-%m-%d') AS fecha,
              p.PersonaId AS personaId, TRIM(pe.PersonaApellido) AS apellido, TRIM(pe.PersonaNombre) AS nombre,
              p.PaseClubOrigen AS clubOrigenId, TRIM(co.ClubNombre) AS clubOrigenNombre,
              p.PaseClubDestino AS clubDestinoId, TRIM(cd.ClubNombre) AS clubDestinoNombre,
              p.PaseMonto AS monto, p.PaseCtaCte AS ctaCte, p.PaseCtaCte2 AS ctaCte2,
              TRIM(p.PaseObservacion) AS observacion, TRIM(p.PaseFirma) AS firma, p.PaseImagen AS imagen
       FROM pase p
       LEFT JOIN persona pe ON pe.PersonaId = p.PersonaId
       LEFT JOIN club co ON co.ClubId = p.PaseClubOrigen
       LEFT JOIN club cd ON cd.ClubId = p.PaseClubDestino
       ORDER BY p.PaseFecha DESC, p.PaseId DESC`
    );
    return rows.map((r) => ({ ...r, monto: Number(r.monto || 0) }));
  }

  static async createPase(d) {
    const [res] = await pool.query(
      `INSERT INTO pase (
        PaseFecha, PersonaId, PaseClubOrigen, PaseClubDestino, PaseMonto,
        PaseCtaCte, PaseObservacion, PaseFirma, PaseImagen, PaseCtaCte2
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        d.fecha,
        d.personaId,
        d.clubOrigenId,
        d.clubDestinoId,
        d.monto ?? 0,
        d.ctaCte ?? 0,
        d.observacion || '',
        d.firma || '',
        d.ctaCte2 ?? 0,
      ]
    );
    return { id: res.insertId };
  }

  static async updatePase(id, d) {
    await pool.query(
      `UPDATE pase SET
        PaseFecha = ?, PersonaId = ?, PaseClubOrigen = ?, PaseClubDestino = ?,
        PaseMonto = ?, PaseCtaCte = ?, PaseObservacion = ?, PaseFirma = ?, PaseCtaCte2 = ?
       WHERE PaseId = ?`,
      [
        d.fecha,
        d.personaId,
        d.clubOrigenId,
        d.clubDestinoId,
        d.monto ?? 0,
        d.ctaCte ?? 0,
        d.observacion || '',
        d.firma || '',
        d.ctaCte2 ?? 0,
        id,
      ]
    );
    return { ok: true };
  }

  static async deletePase(id) {
    await pool.query('DELETE FROM pase WHERE PaseId = ?', [id]);
    return { ok: true };
  }

  // === COMPROBANTES & CTA CTE ===
  static async listComprobantes() {
    const [rows] = await pool.query(
      `SELECT ComprobanteId AS id, DATE_FORMAT(ComprobanteFecha, '%Y-%m-%d') AS fecha,
              ComprobanteMonto AS monto, TRIM(ComprobanteTipo) AS tipo,
              TRIM(ComprobanteDetalle) AS detalle, ComprobanteSuma AS suma
       FROM comprobante
       ORDER BY ComprobanteFecha DESC, ComprobanteId DESC`
    );
    return rows.map((r) => ({ ...r, monto: Number(r.monto || 0) }));
  }

  static async createComprobante(d) {
    const [res] = await pool.query(
      `INSERT INTO comprobante (ComprobanteFecha, ComprobanteMonto, ComprobanteTipo, ComprobanteDetalle, ComprobanteSuma)
       VALUES (?, ?, ?, ?, ?)`,
      [d.fecha, d.monto, d.tipo, d.detalle || '', d.suma]
    );
    return { id: res.insertId };
  }

  static async updateComprobante(id, d) {
    await pool.query(
      `UPDATE comprobante SET ComprobanteFecha = ?, ComprobanteMonto = ?, ComprobanteTipo = ?, ComprobanteDetalle = ?, ComprobanteSuma = ?
       WHERE ComprobanteId = ?`,
      [d.fecha, d.monto, d.tipo, d.detalle || '', d.suma, id]
    );
    return { ok: true };
  }

  static async deleteComprobante(id) {
    await pool.query('DELETE FROM comprobante WHERE ComprobanteId = ?', [id]);
    return { ok: true };
  }

  static async getCtaCte(desde = '2000-01-01') {
    // Saldo inicial anterior a `desde` (replica AddTemporalCtaCte)
    const [[compPrev]] = await pool.query(
      `SELECT COALESCE(SUM(CASE WHEN ComprobanteSuma = 1 THEN ComprobanteMonto ELSE -ComprobanteMonto END), 0) AS saldo
       FROM comprobante WHERE ComprobanteFecha < ?`,
      [desde]
    );
    const [[pasePrev]] = await pool.query(
      `SELECT COALESCE(SUM(
         CASE
           WHEN PaseClubOrigen = 1 AND PaseClubDestino <> 1 THEN PaseMonto
           WHEN PaseClubDestino = 1 THEN -PaseMonto
           ELSE 0
         END
       ), 0) AS saldo
       FROM pase
       WHERE PaseFecha < ? AND PaseCtaCte = 1 AND PaseCtaCte2 = 1`,
      [desde]
    );

    const saldoInicial = Number(compPrev.saldo || 0) + Number(pasePrev.saldo || 0);

    const [compMovs] = await pool.query(
      `SELECT ComprobanteId AS refId, DATE_FORMAT(ComprobanteFecha, '%Y-%m-%d') AS fecha,
              TRIM(ComprobanteTipo) AS tipo, TRIM(ComprobanteDetalle) AS detalle,
              ComprobanteMonto AS monto, ComprobanteSuma AS debeHaber
       FROM comprobante
       WHERE ComprobanteFecha >= ?`,
      [desde]
    );

    const [paseMovs] = await pool.query(
      `SELECT p.PaseId AS refId, DATE_FORMAT(p.PaseFecha, '%Y-%m-%d') AS fecha,
              'PASE' AS tipo,
              CONCAT(TRIM(COALESCE(pe.PersonaCompleto, CONCAT(pe.PersonaApellido, ', ', pe.PersonaNombre))), ' - ',
                TRIM(CASE WHEN p.PaseClubOrigen = 1 THEN COALESCE(cd.ClubNombre, '') ELSE COALESCE(co.ClubNombre, '') END)
              ) AS detalle,
              p.PaseMonto AS monto,
              CASE WHEN p.PaseClubOrigen = 1 AND p.PaseClubDestino <> 1 THEN 1 ELSE 0 END AS debeHaber
       FROM pase p
       LEFT JOIN persona pe ON pe.PersonaId = p.PersonaId
       LEFT JOIN club co ON co.ClubId = p.PaseClubOrigen
       LEFT JOIN club cd ON cd.ClubId = p.PaseClubDestino
       WHERE p.PaseFecha >= ? AND p.PaseCtaCte = 1 AND p.PaseCtaCte2 = 1`,
      [desde]
    );

    const movimientos = [...compMovs, ...paseMovs]
      .map((m) => ({ ...m, monto: Number(m.monto || 0) }))
      .sort((a, b) => a.fecha.localeCompare(b.fecha));

    let saldo = saldoInicial;
    const conSaldo = movimientos.map((m, idx) => {
      saldo += m.debeHaber === 1 ? m.monto : -m.monto;
      return { idx: idx + 1, ...m, saldo };
    });

    return { desde, saldoInicial, saldoActual: saldo, movimientos: conSaldo };
  }

  // === NOTAS ===
  static async listNotas() {
    const [rows] = await pool.query(
      `SELECT NotaId AS id, DATE_FORMAT(NotaFecha, '%Y-%m-%d') AS fecha,
              Usuario AS usuarioId, TRIM(UsuLogin) AS usuLogin,
              TRIM(NotaNombre) AS nombre, TRIM(NotaDetalle) AS detalle, NotaImagen AS imagen
       FROM nota
       ORDER BY NotaFecha DESC, NotaId DESC`
    );
    return rows;
  }

  static async createNota(d, user) {
    const [res] = await pool.query(
      `INSERT INTO nota (NotaFecha, Usuario, UsuLogin, NotaNombre, NotaDetalle, NotaImagen)
       VALUES (?, ?, ?, ?, ?, 0)`,
      [d.fecha, user.id, user.nombre, d.nombre, d.detalle]
    );
    return { id: res.insertId };
  }

  static async updateNota(id, d) {
    await pool.query(
      'UPDATE nota SET NotaFecha = ?, NotaNombre = ?, NotaDetalle = ? WHERE NotaId = ?',
      [d.fecha, d.nombre, d.detalle, id]
    );
    return { ok: true };
  }

  static async deleteNota(id) {
    await pool.query('DELETE FROM nota WHERE NotaId = ?', [id]);
    return { ok: true };
  }

  // === CAMISETAS ===
  static async listCamisetas() {
    const [rows] = await pool.query(
      `SELECT c.CamisetaId AS id, TRIM(c.CamisetaNombre) AS nombre,
              c.TipoCategoriaId AS tipoCategoriaId, TRIM(tc.TipoCategoriaNombre) AS tipoCategoriaNombre,
              c.CamisetaResponsable AS responsableId, TRIM(c.CamisetaMarca) AS marca,
              c.CamisetaTipo AS tipo, TRIM(c.CamisetaSponsor) AS sponsor,
              TRIM(c.CamisetaDetalle) AS detalle, DATE_FORMAT(c.CamisetaFecha, '%Y-%m-%d') AS fecha,
              TRIM(c.CamisetaTalle) AS talle,
              (SELECT COUNT(*) FROM camisetanumero cn WHERE cn.CamisetaId = c.CamisetaId) AS cantNumeros
       FROM camiseta c
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = c.TipoCategoriaId
       ORDER BY c.CamisetaId DESC`
    );
    return rows;
  }

  static async getCamiseta(id) {
    const [[row]] = await pool.query(
      `SELECT c.CamisetaId AS id, TRIM(c.CamisetaNombre) AS nombre,
              c.TipoCategoriaId AS tipoCategoriaId, TRIM(tc.TipoCategoriaNombre) AS tipoCategoriaNombre,
              c.CamisetaResponsable AS responsableId, TRIM(c.CamisetaMarca) AS marca,
              c.CamisetaTipo AS tipo, TRIM(c.CamisetaSponsor) AS sponsor,
              TRIM(c.CamisetaDetalle) AS detalle, DATE_FORMAT(c.CamisetaFecha, '%Y-%m-%d') AS fecha,
              TRIM(c.CamisetaTalle) AS talle
       FROM camiseta c
       LEFT JOIN tipocategoria tc ON tc.TipoCategoriaId = c.TipoCategoriaId
       WHERE c.CamisetaId = ?`,
      [id]
    );
    if (!row) return null;

    const [numeros] = await pool.query(
      `SELECT CamisetaId AS camisetaId, CamisetaNumeroId AS numeroId,
              CamisetaNro AS nro, TRIM(CamisetaEstado) AS estado,
              CamisetaPecho AS pecho, CamisetaPantalon AS pantalon
       FROM camisetanumero
       WHERE CamisetaId = ?
       ORDER BY CamisetaNro ASC`,
      [id]
    );
    return { ...row, numeros };
  }

  static async createCamiseta(d) {
    const [res] = await pool.query(
      `INSERT INTO camiseta (
        CamisetaNombre, TipoCategoriaId, CamisetaResponsable, CamisetaMarca,
        CamisetaTipo, CamisetaFoto, CamisetaSerial, CamisetaSponsor,
        CamisetaDetalle, CamisetaFecha, CamisetaTalle
      ) VALUES (?, ?, ?, ?, ?, '', 0, ?, ?, ?, ?)`,
      [
        d.nombre,
        d.tipoCategoriaId || null,
        d.responsableId ?? 0,
        d.marca || '',
        d.tipo ?? 0,
        d.sponsor || '',
        d.detalle || '',
        d.fecha,
        d.talle || '',
      ]
    );
    return this.getCamiseta(res.insertId);
  }

  static async deleteCamiseta(id) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM camisetanumero WHERE CamisetaId = ?', [id]);
      await conn.query('DELETE FROM camiseta WHERE CamisetaId = ?', [id]);
      await conn.commit();
      return { ok: true };
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  static async addCamisetaNumero(camisetaId, d) {
    const [[{ nextId }]] = await pool.query(
      'SELECT COALESCE(MAX(CamisetaNumeroId), 0) + 1 AS nextId FROM camisetanumero WHERE CamisetaId = ?',
      [camisetaId]
    );
    await pool.query(
      `INSERT INTO camisetanumero (CamisetaId, CamisetaNumeroId, CamisetaNro, CamisetaEstado, CamisetaPecho, CamisetaPantalon)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [camisetaId, nextId, d.nro, d.estado || 'DISPONIBLE', d.pecho ?? 1, d.pantalon ?? 1]
    );
    return this.getCamiseta(camisetaId);
  }

  static async removeCamisetaNumero(camisetaId, numeroId) {
    await pool.query(
      'DELETE FROM camisetanumero WHERE CamisetaId = ? AND CamisetaNumeroId = ?',
      [camisetaId, numeroId]
    );
    return this.getCamiseta(camisetaId);
  }
}

export default SubcomisionModel;
