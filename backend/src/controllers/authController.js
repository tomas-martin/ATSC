import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import pool from '../config/db.js';
import { deriveRole, recordAuthLog, sanitizeUser } from '../utils/authHelpers.js';

export const loginSchema = z.object({
  usuario: z.string().trim().min(1, 'Debe colocar un nombre de usuario'),
  password: z.string().min(1, 'Debe ingresar la contraseña'),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Debe ingresar la contraseña actual'),
    newPassword: z.string().min(6, 'La contraseña nueva debe tener 6 caracteres como mínimo'),
    confirmPassword: z.string().min(6, 'La confirmación debe tener 6 caracteres como mínimo'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  });

async function findUserForAuthByUsername(username) {
  const [rows] = await pool.query(
    `SELECT u.Usuario, u.UsuarioNombre, u.UsuarioDetalle, u.UsuarioPass,
            u.UsuarioTipo, u.UsuarioSubComision,
            ua.PassHash, ua.Rol, ua.Activo
     FROM usuario u
     LEFT JOIN usuario_auth ua ON ua.Usuario = u.Usuario
     WHERE UPPER(TRIM(u.UsuarioNombre)) = UPPER(TRIM(?))
     LIMIT 1`,
    [username]
  );
  return rows[0];
}

async function findUserForAuthById(id) {
  const [rows] = await pool.query(
    `SELECT u.Usuario, u.UsuarioNombre, u.UsuarioDetalle, u.UsuarioPass,
            u.UsuarioTipo, u.UsuarioSubComision,
            ua.PassHash, ua.Rol, ua.Activo
     FROM usuario u
     LEFT JOIN usuario_auth ua ON ua.Usuario = u.Usuario
     WHERE u.Usuario = ?
     LIMIT 1`,
    [id]
  );
  return rows[0];
}

async function verifyPassword(userRow, plainPassword) {
  if (userRow.PassHash) {
    return bcrypt.compare(plainPassword, userRow.PassHash);
  }
  const legacyPass = String(userRow.UsuarioPass || '').trim();
  return legacyPass.length > 0 && plainPassword.trim() === legacyPass;
}

export async function login(req, res, next) {
  try {
    const { usuario, password } = req.body;
    const userRow = await findUserForAuthByUsername(usuario);

    if (!userRow) {
      return res.status(401).json({ error: 'Usuario inexistente o contraseña incorrecta' });
    }

    if (userRow.Activo !== undefined && Number(userRow.Activo) === 0) {
      return res.status(403).json({ error: 'Usuario deshabilitado. Comuníquese con el administrador' });
    }

    const valid = await verifyPassword(userRow, password);
    if (!valid) {
      return res.status(401).json({ error: 'Usuario inexistente o contraseña incorrecta' });
    }

    const role = deriveRole(userRow);

    // Migración transparente: si aún no tenía hash bcrypt, lo generamos en usuario_auth
    if (!userRow.PassHash) {
      const hash = await bcrypt.hash(password.trim(), 10);
      await pool.query(
        `INSERT INTO usuario_auth (Usuario, PassHash, Rol, Activo)
         VALUES (?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE PassHash = VALUES(PassHash), Rol = VALUES(Rol)`,
        [userRow.Usuario, hash, role]
      );
    }

    await recordAuthLog(userRow.Usuario, 'login');

    const safeUser = sanitizeUser({ ...userRow, Rol: role });
    const token = jwt.sign(safeUser, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    });

    res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    await recordAuthLog(req.user.id, 'logout');
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const userRow = await findUserForAuthById(req.user.id);
    if (!userRow || (userRow.Activo !== undefined && Number(userRow.Activo) === 0)) {
      return res.status(401).json({ error: 'Usuario no válido o deshabilitado' });
    }
    res.json({ user: sanitizeUser(userRow) });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const userRow = await findUserForAuthById(req.user.id);
    if (!userRow) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const valid = await verifyPassword(userRow, currentPassword);
    if (!valid) {
      return res.status(400).json({ error: 'La contraseña actual es incorrecta' });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    const role = deriveRole(userRow);
    await pool.query(
      `INSERT INTO usuario_auth (Usuario, PassHash, Rol, Activo)
       VALUES (?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE PassHash = VALUES(PassHash)`,
      [userRow.Usuario, hash, role]
    );

    res.json({ ok: true, message: 'Contraseña actualizada correctamente' });
  } catch (err) {
    next(err);
  }
}
