import { z } from 'zod';
import UserModel from '../models/userModel.js';

export const createUserSchema = z.object({
  nombre: z.string().trim().min(2, 'Nombre de usuario requerido').max(20),
  detalle: z.string().trim().min(2, 'Nombre completo / detalle requerido').max(50),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  tipo: z.coerce.number().int().min(0).max(2).default(0),
  subComision: z.boolean().default(false),
  activo: z.boolean().default(true),
});

export const updateUserSchema = z.object({
  nombre: z.string().trim().min(2).max(20).optional(),
  detalle: z.string().trim().min(2).max(50).optional(),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres').optional().or(z.literal('')),
  tipo: z.coerce.number().int().min(0).max(2).optional(),
  subComision: z.boolean().optional(),
  activo: z.boolean().optional(),
});

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await UserModel.getAll(req.query.search || '');
    res.json(users);
  } catch (err) {
    next(err);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await UserModel.getById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const newUser = await UserModel.create(req.body);
    res.status(201).json(newUser);
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const updatedUser = await UserModel.update(req.params.id, req.body);
    res.json(updatedUser);
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    if (Number(req.params.id) === Number(req.user.id)) {
      return res.status(400).json({ error: 'No podés eliminar tu propio usuario mientras estás conectado' });
    }
    const result = await UserModel.delete(req.params.id);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
