-- Migración Fase 1 (MySQL 8) - Tabla satélite de autenticación moderna
-- No modifica el esquema legacy de `usuario`, garantizando compatibilidad total con GeneXus 9.

CREATE TABLE IF NOT EXISTS usuario_auth (
  Usuario MEDIUMINT NOT NULL,
  PassHash VARCHAR(255) NULL,
  Rol VARCHAR(30) NOT NULL DEFAULT 'usuario',
  Activo TINYINT(1) NOT NULL DEFAULT 1,
  UpdatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (Usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
