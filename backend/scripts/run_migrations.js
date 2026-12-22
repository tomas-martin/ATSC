import pool from '../src/config/db.js';

async function run() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS usuario_auth (
        Usuario MEDIUMINT NOT NULL,
        PassHash VARCHAR(255) NULL,
        Rol VARCHAR(30) NOT NULL DEFAULT 'usuario',
        Activo TINYINT(1) NOT NULL DEFAULT 1,
        UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (Usuario)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      INSERT INTO usuario_auth (Usuario, Rol, Activo)
      SELECT
        u.Usuario,
        CASE
          WHEN u.UsuarioTipo = 1 OR UPPER(TRIM(u.UsuarioNombre)) = 'RODRIGO' THEN 'admin'
          WHEN u.UsuarioSubComision = 1 THEN 'subcomision'
          WHEN u.UsuarioTipo = 2 THEN 'lectura'
          ELSE 'usuario'
        END AS Rol,
        1 AS Activo
      FROM usuario u
      ON DUPLICATE KEY UPDATE
        Rol = VALUES(Rol)
    `);

    console.log('Migration 001 (usuario_auth) applied and synchronized cleanly');
  } finally {
    await pool.end();
  }
}

run().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
