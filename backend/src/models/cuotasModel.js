import pool from '../config/db.js';

const MESES = [
  '',
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE',
];

class CuotasModel {
  static async listByPersona(personaId, anio = '') {
    const params = [personaId];
    let anioSql = '';
    if (anio !== '' && anio !== 'all') {
      anioSql = 'AND CuotaAnio = ?';
      params.push(Number(anio));
    }
    const [rows] = await pool.query(
      `SELECT PersonaId AS personaId, CuotaAnio AS anio, CuotaMes AS mes,
              DATE_FORMAT(CuotaFecha, '%Y-%m-%d') AS fecha, CuotaMonto AS monto
       FROM personacuota
       WHERE PersonaId = ? ${anioSql}
       ORDER BY CuotaAnio DESC, CuotaMes DESC`,
      params
    );
    return rows.map((r) => ({ ...r, mesNombre: MESES[r.mes] || String(r.mes) }));
  }

  static async upsert(personaId, { anio, mes, fecha, monto }) {
    await pool.query(
      `INSERT INTO personacuota (PersonaId, CuotaAnio, CuotaMes, CuotaFecha, CuotaMonto)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE CuotaFecha = VALUES(CuotaFecha), CuotaMonto = VALUES(CuotaMonto)`,
      [personaId, anio, mes, fecha, monto]
    );
    return this.listByPersona(personaId, anio);
  }

  static async remove(personaId, anio, mes) {
    await pool.query(
      'DELETE FROM personacuota WHERE PersonaId = ? AND CuotaAnio = ? AND CuotaMes = ?',
      [personaId, anio, mes]
    );
    return this.listByPersona(personaId, anio);
  }

  static async getResumen({ anio, tipo = 0 }) {
    const year = Number(anio) || new Date().getFullYear();
    const byFecha = Number(tipo) === 0;

    const sql = byFecha
      ? `SELECT MONTH(CuotaFecha) AS mes, COUNT(*) AS cantCuota, COALESCE(SUM(CuotaMonto), 0) AS monto
         FROM personacuota
         WHERE YEAR(CuotaFecha) = ?
         GROUP BY MONTH(CuotaFecha)`
      : `SELECT CuotaMes AS mes, COUNT(*) AS cantCuota, COALESCE(SUM(CuotaMonto), 0) AS monto
         FROM personacuota
         WHERE CuotaAnio = ?
         GROUP BY CuotaMes`;

    const [rows] = await pool.query(sql, [year]);
    const byMes = new Map(rows.map((r) => [Number(r.mes), r]));

    let totalAnual = 0;
    let totalCuotas = 0;
    const meses = [];
    for (let m = 1; m <= 12; m++) {
      const r = byMes.get(m);
      const monto = Number(r?.monto || 0);
      const cantCuota = Number(r?.cantCuota || 0);
      totalAnual += monto;
      totalCuotas += cantCuota;
      meses.push({
        mes: m,
        mesNombre: MESES[m],
        cantCuota,
        monto,
        promedio: cantCuota > 0 ? Math.round(monto / cantCuota) : 0,
      });
    }

    return { anio: year, tipo: Number(tipo), totalAnual, totalCuotas, meses };
  }
}

export default CuotasModel;
