import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

router.get('/tipos-persona', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT TipoPersonaId AS id, TRIM(TipoPersonaNombre) AS nombre FROM tipopersona ORDER BY TipoPersonaId ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get('/tipos-categoria', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT TipoCategoriaId AS id, TRIM(TipoCategoriaNombre) AS nombre FROM tipocategoria ORDER BY TipoCategoriaId ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get('/puestos', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT PuestoId AS id, TRIM(PuestoNombre) AS nombre FROM puesto ORDER BY PuestoId ASC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
