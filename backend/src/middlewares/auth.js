import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Sesión no iniciada o token faltante' });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: 'JWT_SECRET no configurado en el servidor' });
    }
    const payload = jwt.verify(token, secret);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || (req.user.rol !== 'admin' && req.user.tipo !== 1)) {
    return res.status(403).json({ error: 'Permiso denegado: requiere rol administrador' });
  }
  next();
}

export function requireSubComision(req, res, next) {
  if (!req.user || (req.user.rol !== 'admin' && !req.user.subComision)) {
    return res.status(403).json({ error: 'Permiso denegado: requiere acceso de Subcomisión' });
  }
  next();
}

export function requireWrite(req, res, next) {
  if (!req.user || req.user.rol === 'lectura' || req.user.tipo === 2) {
    return res.status(403).json({ error: 'Permiso denegado: usuario de solo lectura' });
  }
  next();
}

export function requireCuotasAccess(req, res, next) {
  if (
    !req.user ||
    (req.user.rol !== 'admin' &&
      req.user.tipo !== 1 &&
      !req.user.subComision &&
      Number(req.user.tipo) === 0)
  ) {
    return res.status(403).json({ error: 'Permiso denegado: no tiene acceso a Cuotas' });
  }
  next();
}
