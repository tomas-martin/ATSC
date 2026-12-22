import pool from '../config/db.js';

export function deriveRole({ UsuarioTipo, UsuarioSubComision, UsuarioNombre, Rol }) {
  if (Rol) return Rol;
  if (UsuarioTipo === 1 || String(UsuarioNombre || '').trim().toUpperCase() === 'RODRIGO') {
    return 'admin';
  }
  if (Number(UsuarioSubComision) === 1) {
    return 'subcomision';
  }
  if (Number(UsuarioTipo) === 2) {
    return 'lectura';
  }
  return 'usuario';
}

export function sanitizeUser(row) {
  if (!row) return null;
  const nombre = String(row.UsuarioNombre || '').trim();
  const detalle = String(row.UsuarioDetalle || '').trim();
  const rol = deriveRole(row);
  return {
    id: Number(row.Usuario),
    nombre,
    detalle,
    tipo: Number(row.UsuarioTipo ?? 0),
    subComision: Number(row.UsuarioSubComision ?? 0) === 1,
    rol,
    activo: row.Activo === undefined ? true : Number(row.Activo) === 1,
  };
}

export async function recordAuthLog(usuarioId, evento) {
  const label = evento === 'logout' ? 'LOG OUT' : 'LOG IN';
  await pool.query(
    'INSERT INTO logs (Usuario, LogsFecha, LogsEvento) VALUES (?, NOW(), ?)',
    [usuarioId, label]
  );
}
