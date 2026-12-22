/*
SQLyog Community Edition- MySQL GUI v5.22a
Host - 8.4.4 : Database - atsc_new
*********************************************************************
Server version : 8.4.4
*/

/*!40101 SET NAMES utf8 */;

/*!40101 SET SQL_MODE=''*/;

create database if not exists `atsc_new`;

USE `atsc_new`;

/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;

/*Table structure for table `archivo` */

DROP TABLE IF EXISTS `archivo`;

CREATE TABLE `archivo` (
  `ArchivoId` bigint NOT NULL AUTO_INCREMENT,
  `ArchivoBlob` longblob NOT NULL,
  `ArchivoNombre` char(40) NOT NULL,
  `ArchivoExtension` char(20) NOT NULL,
  `ArchivoNro` bigint NOT NULL,
  PRIMARY KEY (`ArchivoId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `asistencia` */

DROP TABLE IF EXISTS `asistencia`;

CREATE TABLE `asistencia` (
  `AsistenciaId` bigint NOT NULL AUTO_INCREMENT,
  `AsistenciaDT` bigint NOT NULL,
  `AsistenciaAC` bigint NOT NULL,
  `AsistenciaPF` bigint NOT NULL,
  `TipoCategoriaId` smallint NOT NULL,
  `AsistenciaFecha` date NOT NULL,
  `AsistenciaHoraInicio` char(20) NOT NULL,
  `AsistenciaHoraFin` char(20) NOT NULL,
  `Usuario` mediumint DEFAULT NULL,
  PRIMARY KEY (`AsistenciaId`),
  KEY `IASISTENCIA1` (`TipoCategoriaId`),
  KEY `IASISTENCIA2` (`Usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=1858 DEFAULT CHARSET=latin1;

/*Table structure for table `asistencialevel1` */

DROP TABLE IF EXISTS `asistencialevel1`;

CREATE TABLE `asistencialevel1` (
  `AsistenciaId` bigint NOT NULL,
  `PersonaId` bigint NOT NULL,
  PRIMARY KEY (`AsistenciaId`,`PersonaId`),
  KEY `IASISTENCIALEVEL11` (`PersonaId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `camiseta` */

DROP TABLE IF EXISTS `camiseta`;

CREATE TABLE `camiseta` (
  `CamisetaId` bigint NOT NULL AUTO_INCREMENT,
  `CamisetaNombre` char(20) NOT NULL,
  `TipoCategoriaId` smallint DEFAULT NULL,
  `CamisetaResponsable` bigint NOT NULL,
  `CamisetaMarca` char(50) NOT NULL,
  `CamisetaTipo` smallint NOT NULL,
  `CamisetaFoto` longblob NOT NULL,
  `CamisetaSerial` bigint NOT NULL,
  `CamisetaSponsor` char(100) NOT NULL,
  `CamisetaDetalle` char(100) NOT NULL,
  `CamisetaFecha` date NOT NULL,
  `CamisetaTalle` char(5) NOT NULL,
  PRIMARY KEY (`CamisetaId`),
  KEY `ICAMISETA1` (`TipoCategoriaId`)
) ENGINE=InnoDB AUTO_INCREMENT=45 DEFAULT CHARSET=latin1;

/*Table structure for table `camisetanumero` */

DROP TABLE IF EXISTS `camisetanumero`;

CREATE TABLE `camisetanumero` (
  `CamisetaId` bigint NOT NULL,
  `CamisetaNumeroId` bigint NOT NULL,
  `CamisetaNro` smallint NOT NULL,
  `CamisetaEstado` char(30) NOT NULL,
  `CamisetaPecho` smallint NOT NULL,
  `CamisetaPantalon` smallint NOT NULL,
  PRIMARY KEY (`CamisetaId`,`CamisetaNumeroId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `categoria` */

DROP TABLE IF EXISTS `categoria`;

CREATE TABLE `categoria` (
  `CategoriaId` smallint NOT NULL AUTO_INCREMENT,
  `CategoriaNombre` char(20) NOT NULL,
  `CategoriaDT` bigint NOT NULL,
  `CategoriaAC` bigint NOT NULL,
  `CategoriaPF` bigint NOT NULL,
  `CategoriaClase` char(10) NOT NULL,
  `CategoriaEstado` smallint NOT NULL,
  `CategoriaFecha` date NOT NULL,
  `CategoriaHasta` char(10) NOT NULL,
  `CategoriaDetalle` char(100) NOT NULL,
  `CategoriaDL` bigint NOT NULL,
  `CategoriaClub` char(100) NOT NULL,
  `CategoriaTorneo` char(20) NOT NULL,
  `TipoCategoriaId` smallint NOT NULL,
  `CategoriaFEFUSA` smallint NOT NULL,
  `CategoriaLetra` smallint DEFAULT NULL,
  PRIMARY KEY (`CategoriaId`),
  KEY `ICATEGORIA1` (`TipoCategoriaId`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=latin1;

/*Table structure for table `categoriajugador` */

DROP TABLE IF EXISTS `categoriajugador`;

CREATE TABLE `categoriajugador` (
  `CategoriaId` smallint NOT NULL,
  `PersonaId` bigint NOT NULL,
  `PuestoId` smallint DEFAULT NULL,
  `JugadorOrigen` smallint DEFAULT NULL,
  PRIMARY KEY (`CategoriaId`,`PersonaId`),
  KEY `ICATEGORIAJUGADOR1` (`PersonaId`),
  KEY `ICATEGORIAJUGADOR3` (`PuestoId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `club` */

DROP TABLE IF EXISTS `club`;

CREATE TABLE `club` (
  `ClubId` bigint NOT NULL AUTO_INCREMENT,
  `ClubNombre` char(40) NOT NULL,
  `ClubDireccion` varchar(500) NOT NULL,
  PRIMARY KEY (`ClubId`)
) ENGINE=InnoDB AUTO_INCREMENT=274 DEFAULT CHARSET=latin1;

/*Table structure for table `clubequipo` */

DROP TABLE IF EXISTS `clubequipo`;

CREATE TABLE `clubequipo` (
  `ClubId` bigint NOT NULL,
  `EquipoId` mediumint NOT NULL,
  `ClubEscudo` char(20) NOT NULL,
  PRIMARY KEY (`ClubId`,`EquipoId`),
  KEY `ICLUBEQUIPO2` (`EquipoId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `comprobante` */

DROP TABLE IF EXISTS `comprobante`;

CREATE TABLE `comprobante` (
  `ComprobanteId` int NOT NULL AUTO_INCREMENT,
  `ComprobanteFecha` date NOT NULL,
  `ComprobanteMonto` decimal(11,2) NOT NULL,
  `ComprobanteTipo` char(100) NOT NULL,
  `ComprobanteDetalle` char(100) NOT NULL,
  `ComprobanteSuma` smallint NOT NULL,
  PRIMARY KEY (`ComprobanteId`)
) ENGINE=InnoDB AUTO_INCREMENT=77 DEFAULT CHARSET=latin1;

/*Table structure for table `equipo` */

DROP TABLE IF EXISTS `equipo`;

CREATE TABLE `equipo` (
  `EquipoId` mediumint NOT NULL AUTO_INCREMENT,
  `EquipoNombre` char(40) NOT NULL,
  `EquipoCampeonato` bigint DEFAULT NULL,
  PRIMARY KEY (`EquipoId`)
) ENGINE=InnoDB AUTO_INCREMENT=324 DEFAULT CHARSET=latin1;

/*Table structure for table `fnacimiento` */

DROP TABLE IF EXISTS `fnacimiento`;

CREATE TABLE `fnacimiento` (
  `FNacimientoId` bigint NOT NULL AUTO_INCREMENT,
  `PersonaId` bigint NOT NULL,
  `FNacimientoDia` smallint NOT NULL,
  `FNacimientoMes` smallint NOT NULL,
  PRIMARY KEY (`FNacimientoId`),
  KEY `IFNACIMIENTO2` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=5863 DEFAULT CHARSET=latin1;

/*Table structure for table `logs` */

DROP TABLE IF EXISTS `logs`;

CREATE TABLE `logs` (
  `LogsId` bigint NOT NULL AUTO_INCREMENT,
  `Usuario` mediumint NOT NULL,
  `LogsFecha` datetime NOT NULL,
  `LogsEvento` char(20) NOT NULL,
  PRIMARY KEY (`LogsId`),
  KEY `ILOGS1` (`Usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=8539 DEFAULT CHARSET=latin1;

/*Table structure for table `mensaje` */

DROP TABLE IF EXISTS `mensaje`;

CREATE TABLE `mensaje` (
  `MensajeId` mediumint NOT NULL,
  `MensajeLinea1` char(60) NOT NULL,
  `MensajeLinea2` char(60) NOT NULL,
  `MensajeLinea3` char(60) NOT NULL,
  PRIMARY KEY (`MensajeId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `nota` */

DROP TABLE IF EXISTS `nota`;

CREATE TABLE `nota` (
  `NotaId` bigint NOT NULL AUTO_INCREMENT,
  `NotaFecha` date NOT NULL,
  `Usuario` mediumint NOT NULL,
  `UsuLogin` char(20) NOT NULL,
  `NotaNombre` char(50) NOT NULL,
  `NotaDetalle` varchar(500) NOT NULL,
  `NotaImagen` smallint NOT NULL,
  PRIMARY KEY (`NotaId`),
  KEY `INOTA1` (`Usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=latin1;

/*Table structure for table `observaciones` */

DROP TABLE IF EXISTS `observaciones`;

CREATE TABLE `observaciones` (
  `ObservacionesId` int NOT NULL AUTO_INCREMENT,
  `ObservacionesFecha` date NOT NULL,
  `ObservacionesTexto` char(100) NOT NULL,
  PRIMARY KEY (`ObservacionesId`)
) ENGINE=InnoDB AUTO_INCREMENT=164 DEFAULT CHARSET=latin1;

/*Table structure for table `parametros` */

DROP TABLE IF EXISTS `parametros`;

CREATE TABLE `parametros` (
  `ParametrosId` smallint NOT NULL AUTO_INCREMENT,
  `ParametrosNombre` char(50) NOT NULL,
  `ParametrosValor` char(200) NOT NULL,
  `ParametrosHtml` text NOT NULL,
  PRIMARY KEY (`ParametrosId`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=latin1;

/*Table structure for table `partido` */

DROP TABLE IF EXISTS `partido`;

CREATE TABLE `partido` (
  `PartidoId` bigint NOT NULL AUTO_INCREMENT,
  `PartidoFecha` datetime NOT NULL,
  `PartidoFechaNro` smallint NOT NULL,
  `TorneoId` bigint NOT NULL,
  `EquipoIdLocal` smallint NOT NULL,
  `PartidoLocal` smallint NOT NULL,
  `EquipoIdVisitante` smallint NOT NULL,
  `PartidoVisitante` smallint NOT NULL,
  `PartidoCerrado` smallint NOT NULL,
  `PartidoVideo` varchar(400) DEFAULT NULL,
  `PartidoFoto` smallint DEFAULT NULL,
  `PartidoPenalesLocal` int DEFAULT '0',
  `PartidoPenalesVisitante` int DEFAULT '0',
  PRIMARY KEY (`PartidoId`),
  KEY `IPARTIDO1` (`TorneoId`),
  KEY `PartidoCerrado` (`PartidoCerrado`)
) ENGINE=InnoDB AUTO_INCREMENT=19788 DEFAULT CHARSET=latin1;

/*Table structure for table `partidoplantel` */

DROP TABLE IF EXISTS `partidoplantel`;

CREATE TABLE `partidoplantel` (
  `PartidoId` bigint NOT NULL,
  `PlantelId` smallint NOT NULL,
  `PersonaId` bigint NOT NULL,
  `PlantelGol` smallint NOT NULL,
  `PlantelAmarilla` smallint NOT NULL,
  `PlantelAzul` smallint NOT NULL,
  `PlantelNroCamiseta` smallint NOT NULL,
  `PlantelFalta` smallint NOT NULL,
  `PlantelSuspendido` smallint NOT NULL,
  `PlantelCapitan` smallint DEFAULT NULL,
  `Plantel_PT_Inicio` smallint DEFAULT NULL,
  `Plantel_PT_Fin` smallint DEFAULT NULL,
  `Plantel_ST_Inicio` smallint DEFAULT NULL,
  `Plantel_ST_Fin` smallint DEFAULT NULL,
  `PlantelFechasSuspension` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`PartidoId`,`PlantelId`),
  UNIQUE KEY `UIPARTIDOPLANTEL` (`PartidoId`,`PersonaId`),
  KEY `IPARTIDOPLANTEL2` (`PersonaId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `pase` */

DROP TABLE IF EXISTS `pase`;

CREATE TABLE `pase` (
  `PaseId` bigint NOT NULL AUTO_INCREMENT,
  `PaseFecha` date NOT NULL,
  `PersonaId` bigint NOT NULL,
  `PaseClubOrigen` bigint NOT NULL,
  `PaseClubDestino` bigint NOT NULL,
  `PaseMonto` decimal(9,2) NOT NULL,
  `PaseCtaCte` smallint NOT NULL,
  `PaseObservacion` varchar(400) NOT NULL,
  `PaseFirma` char(40) NOT NULL,
  `PaseImagen` smallint NOT NULL,
  `PaseCtaCte2` smallint NOT NULL,
  PRIMARY KEY (`PaseId`),
  KEY `IPASE1` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=192 DEFAULT CHARSET=latin1;

/*Table structure for table `persona` */

DROP TABLE IF EXISTS `persona`;

CREATE TABLE `persona` (
  `PersonaId` bigint NOT NULL AUTO_INCREMENT,
  `PersonaApellido` char(40) NOT NULL,
  `PersonaNombre` char(40) NOT NULL,
  `PersonaFNac` date NOT NULL,
  `PersonaDomicilio` char(40) NOT NULL,
  `PersonaLocalidad` char(40) NOT NULL,
  `PersonaGrupo` char(5) NOT NULL,
  `PersonaObraSocial` char(40) NOT NULL,
  `PersonaTelefono` char(15) NOT NULL,
  `PersonaTelefono1` char(15) NOT NULL,
  `PersonaTelefono2` char(15) NOT NULL,
  `PersonaDocumento` int NOT NULL,
  `PersonaEstado` smallint NOT NULL,
  `PersonaNroCarnet` int NOT NULL,
  `PersonaCarnet` smallint NOT NULL,
  `PersonaFoto` longblob,
  `PersonaFotoNombre` char(100) DEFAULT NULL,
  `PersonaFotoExtension` char(20) DEFAULT NULL,
  `PersonaAsistencia` smallint DEFAULT NULL,
  `PersonaCompleto` char(100) DEFAULT NULL,
  `PersonaMail` char(100) DEFAULT NULL,
  `PersonaMail2` char(100) DEFAULT NULL,
  `PersonaNSocio` int DEFAULT NULL,
  PRIMARY KEY (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=851 DEFAULT CHARSET=latin1;

/*Table structure for table `personacuota` */

DROP TABLE IF EXISTS `personacuota`;

CREATE TABLE `personacuota` (
  `PersonaId` bigint NOT NULL,
  `CuotaAnio` smallint NOT NULL,
  `CuotaMes` smallint NOT NULL,
  `CuotaFecha` date NOT NULL,
  `CuotaMonto` mediumint NOT NULL,
  PRIMARY KEY (`PersonaId`,`CuotaAnio`,`CuotaMes`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `personalevel1` */

DROP TABLE IF EXISTS `personalevel1`;

CREATE TABLE `personalevel1` (
  `PersonaId` bigint NOT NULL,
  `TipoPersonaId` smallint NOT NULL,
  PRIMARY KEY (`PersonaId`,`TipoPersonaId`),
  KEY `IPERSONALEVEL11` (`TipoPersonaId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `personalevel2` */

DROP TABLE IF EXISTS `personalevel2`;

CREATE TABLE `personalevel2` (
  `PersonaId` bigint NOT NULL,
  `HabilitadoFecha` smallint NOT NULL,
  `Foto_Perfil` smallint NOT NULL,
  `Foto_DNI_Frente` smallint NOT NULL,
  `Foto_DNI_Dorso` smallint NOT NULL,
  `Pago_Derecho` smallint NOT NULL,
  `Pago_Carnet` smallint NOT NULL,
  `Ficha_Medica` smallint NOT NULL,
  PRIMARY KEY (`PersonaId`,`HabilitadoFecha`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `puesto` */

DROP TABLE IF EXISTS `puesto`;

CREATE TABLE `puesto` (
  `PuestoId` smallint NOT NULL AUTO_INCREMENT,
  `PuestoNombre` char(20) NOT NULL,
  PRIMARY KEY (`PuestoId`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalarchivo` */

DROP TABLE IF EXISTS `temporalarchivo`;

CREATE TABLE `temporalarchivo` (
  `TemporalArchivoId` bigint NOT NULL AUTO_INCREMENT,
  `TemporalArchivoNIndice` bigint NOT NULL,
  `TemporalArchivoNombre` char(200) NOT NULL,
  PRIMARY KEY (`TemporalArchivoId`)
) ENGINE=InnoDB AUTO_INCREMENT=6352 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalasistencia` */

DROP TABLE IF EXISTS `temporalasistencia`;

CREATE TABLE `temporalasistencia` (
  `TemporalAsistenciaId` bigint NOT NULL AUTO_INCREMENT,
  `PersonaId` bigint NOT NULL,
  `TemporalAsistencia01` smallint NOT NULL,
  `TemporalAsistencia02` smallint NOT NULL,
  `TemporalAsistencia03` smallint NOT NULL,
  `TemporalAsistencia04` smallint NOT NULL,
  `TemporalAsistencia05` smallint NOT NULL,
  `TemporalAsistencia06` smallint NOT NULL,
  `TemporalAsistencia07` smallint NOT NULL,
  `TemporalAsistencia08` smallint NOT NULL,
  `TemporalAsistencia09` smallint NOT NULL,
  `TemporalAsistencia10` smallint NOT NULL,
  `TemporalAsistencia11` smallint NOT NULL,
  `TemporalAsistencia12` smallint NOT NULL,
  `TemporalAsistencia01_Pago` smallint NOT NULL,
  `TemporalAsistencia02_Pago` smallint NOT NULL,
  `TemporalAsistencia03_Pago` smallint NOT NULL,
  `TemporalAsistencia04_Pago` smallint NOT NULL,
  `TemporalAsistencia05_Pago` smallint NOT NULL,
  `TemporalAsistencia06_Pago` smallint NOT NULL,
  `TemporalAsistencia07_Pago` smallint NOT NULL,
  `TemporalAsistencia08_Pago` smallint NOT NULL,
  `TemporalAsistencia09_Pago` smallint NOT NULL,
  `TemporalAsistencia10_Pago` smallint NOT NULL,
  `TemporalAsistencia11_Pago` smallint NOT NULL,
  `TemporalAsistencia12_Pago` smallint NOT NULL,
  `TemporalAsistenciaTipoCategori` smallint DEFAULT NULL,
  PRIMARY KEY (`TemporalAsistenciaId`),
  KEY `ITEMPORALASISTENCIA1` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=919681 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalctacte` */

DROP TABLE IF EXISTS `temporalctacte`;

CREATE TABLE `temporalctacte` (
  `TemporalCtaCteId` int NOT NULL AUTO_INCREMENT,
  `TemporalCtaCteFecha` date NOT NULL,
  `TemporalCtaCteTipo` char(100) NOT NULL,
  `TemporalCtaCteDetalle` char(100) NOT NULL,
  `TemporalCtaCteMonto` decimal(11,2) DEFAULT NULL,
  `TemporalCtaCteDebeHaber` smallint NOT NULL,
  PRIMARY KEY (`TemporalCtaCteId`)
) ENGINE=InnoDB AUTO_INCREMENT=6599 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalequipo` */

DROP TABLE IF EXISTS `temporalequipo`;

CREATE TABLE `temporalequipo` (
  `TemporalEquipoId` smallint NOT NULL AUTO_INCREMENT,
  `EquipoId` mediumint NOT NULL,
  `TemporalEquipoNIndice` smallint NOT NULL,
  PRIMARY KEY (`TemporalEquipoId`),
  UNIQUE KEY `UIEQUIPO` (`EquipoId`)
) ENGINE=InnoDB AUTO_INCREMENT=188 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalgeneral` */

DROP TABLE IF EXISTS `temporalgeneral`;

CREATE TABLE `temporalgeneral` (
  `TemporalGeneralId` bigint NOT NULL AUTO_INCREMENT,
  `TemporalGeneralEquipoId` mediumint NOT NULL,
  `TemporalGeneralEquipoNombre` char(40) NOT NULL,
  `TemporalGeneralPT` smallint NOT NULL,
  `TemporalGeneralC15PT` smallint NOT NULL,
  `TemporalGeneralC15PJ` smallint NOT NULL,
  `TemporalGeneralC17PT` smallint NOT NULL,
  `TemporalGeneralC17PJ` smallint NOT NULL,
  `TemporalGeneralC20PT` smallint NOT NULL,
  `TemporalGeneralC20PJ` smallint NOT NULL,
  `TemporalGeneralPlatOff_1` smallint NOT NULL,
  `TemporalGeneralPlayOff_2` smallint NOT NULL,
  `TemporalGeneralCategoria` char(20) NOT NULL,
  `TemporalGeneralCampeon` smallint NOT NULL,
  PRIMARY KEY (`TemporalGeneralId`),
  KEY `ORDEN` (`TemporalGeneralPT`)
) ENGINE=InnoDB AUTO_INCREMENT=6924 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalgoleador` */

DROP TABLE IF EXISTS `temporalgoleador`;

CREATE TABLE `temporalgoleador` (
  `TemporalGoleadorId` bigint NOT NULL AUTO_INCREMENT,
  `PersonaId` bigint NOT NULL,
  `TemporalGoleadorCantidad` bigint NOT NULL,
  `TemporalGoleadorC15` bigint NOT NULL,
  `TemporalGoleadorC17` bigint NOT NULL,
  `TemporalGoleadorC20` bigint NOT NULL,
  `TemporalGoleadorPrimera` bigint NOT NULL,
  `TemporalGoleadorPartidos` bigint NOT NULL,
  PRIMARY KEY (`TemporalGoleadorId`),
  KEY `ITEMPORALGOLEADOR1` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=2943 DEFAULT CHARSET=latin1 ROW_FORMAT=DYNAMIC;

/*Table structure for table `temporalgoleadorlevel1` */

DROP TABLE IF EXISTS `temporalgoleadorlevel1`;

CREATE TABLE `temporalgoleadorlevel1` (
  `TemporalGoleadorId` smallint NOT NULL,
  `EquipoId` mediumint NOT NULL,
  `TemporalGolCantidad` smallint NOT NULL,
  PRIMARY KEY (`TemporalGoleadorId`,`EquipoId`),
  KEY `ITEMPORALGOLEADORLEVEL11` (`EquipoId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `temporalgoleadorlevel2` */

DROP TABLE IF EXISTS `temporalgoleadorlevel2`;

CREATE TABLE `temporalgoleadorlevel2` (
  `TemporalGoleadorId` smallint NOT NULL,
  `Fecha` smallint NOT NULL,
  `FechaCantidad` bigint NOT NULL,
  `FechaGol` bigint NOT NULL,
  PRIMARY KEY (`TemporalGoleadorId`,`Fecha`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `temporalplantel` */

DROP TABLE IF EXISTS `temporalplantel`;

CREATE TABLE `temporalplantel` (
  `TemporalPlantelId` bigint NOT NULL AUTO_INCREMENT,
  `PersonaId` bigint NOT NULL,
  `TemporalPlantelPJ` smallint NOT NULL,
  `TemporalPlantelGol` smallint NOT NULL,
  `TemporalPlantelAm` smallint NOT NULL,
  `TemporalPlantelAz` smallint NOT NULL,
  `TemporalPlantelFalta` smallint NOT NULL,
  `TemporalPlantelSuspendido` smallint NOT NULL,
  `TemporalPlantelEquipoNombre` char(40) NOT NULL,
  `TemporalPlantel_PT_Inicio` smallint DEFAULT NULL,
  `TemporalPlantel_PT_Fin` smallint DEFAULT NULL,
  `TemporalPlantel_ST_Inicio` smallint DEFAULT NULL,
  `TemporalPlantel_ST_Fin` smallint DEFAULT NULL,
  `TemporalPlantelCumplio` smallint DEFAULT NULL,
  PRIMARY KEY (`TemporalPlantelId`),
  KEY `ITEMPORALPLANTEL1` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=112780 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalplanteljugador` */

DROP TABLE IF EXISTS `temporalplanteljugador`;

CREATE TABLE `temporalplanteljugador` (
  `TemporalPlantelJugadorId` bigint NOT NULL AUTO_INCREMENT,
  `PersonaId` bigint NOT NULL,
  `TorneoId` bigint NOT NULL,
  `TemporalPlantelJugadorPJ` smallint NOT NULL,
  `TemporalPlantelJugadorGol` smallint NOT NULL,
  `TemporalPlantelJugadorAz` smallint NOT NULL,
  `TemporalPlantelJugadorFalta` smallint NOT NULL,
  `TemporalPlantelJugadorAm` smallint NOT NULL,
  PRIMARY KEY (`TemporalPlantelJugadorId`),
  KEY `ITEMPORALPLANTELJUGADOR1` (`TorneoId`),
  KEY `ITEMPORALPLANTELJUGADOR2` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=8067 DEFAULT CHARSET=latin1;

/*Table structure for table `tipocategoria` */

DROP TABLE IF EXISTS `tipocategoria`;

CREATE TABLE `tipocategoria` (
  `TipoCategoriaId` smallint NOT NULL AUTO_INCREMENT,
  `TipoCategoriaNombre` char(20) NOT NULL,
  PRIMARY KEY (`TipoCategoriaId`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=latin1;

/*Table structure for table `tipopersona` */

DROP TABLE IF EXISTS `tipopersona`;

CREATE TABLE `tipopersona` (
  `TipoPersonaId` smallint NOT NULL AUTO_INCREMENT,
  `TipoPersonaNombre` char(30) NOT NULL,
  PRIMARY KEY (`TipoPersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=latin1;

/*Table structure for table `torneo` */

DROP TABLE IF EXISTS `torneo`;

CREATE TABLE `torneo` (
  `TorneoId` bigint NOT NULL AUTO_INCREMENT,
  `TorneoNombre` varchar(60) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `TorneoFecha` char(4) NOT NULL,
  `TipoCategoriaId` smallint NOT NULL,
  `TorneoCampeon` mediumint DEFAULT '0',
  `TorneoEquipoCant` smallint DEFAULT '0',
  `TorneoZona` smallint DEFAULT '0',
  `TorneoEstado` smallint DEFAULT '0',
  `TorneoCantFecha` smallint DEFAULT NULL,
  `TorneoFase` smallint DEFAULT NULL,
  `TorneoCampeon2` mediumint DEFAULT NULL,
  `TorneoCampeon1` mediumint DEFAULT NULL,
  `TorneoCopa` smallint DEFAULT NULL,
  `TorneoId2` bigint DEFAULT NULL,
  `TorneoId3` bigint DEFAULT NULL,
  `TorneoTipo` smallint DEFAULT NULL,
  PRIMARY KEY (`TorneoId`),
  KEY `ITORNEO1` (`TipoCategoriaId`)
) ENGINE=InnoDB AUTO_INCREMENT=153 DEFAULT CHARSET=latin1;

/*Table structure for table `torneoclub` */

DROP TABLE IF EXISTS `torneoclub`;

CREATE TABLE `torneoclub` (
  `TorneoId` bigint NOT NULL,
  `ClubId` bigint NOT NULL,
  `EquipoId` mediumint NOT NULL,
  `PJ` smallint DEFAULT NULL,
  `G` smallint DEFAULT NULL,
  `E` smallint DEFAULT NULL,
  `P` smallint DEFAULT NULL,
  `GF` smallint DEFAULT NULL,
  `GC` smallint DEFAULT NULL,
  `PT` smallint DEFAULT NULL,
  `ClubZona` char(3) DEFAULT NULL,
  `DF_1` smallint DEFAULT NULL,
  `ClubCopa` smallint DEFAULT NULL,
  `PT_PlayOff1` smallint DEFAULT NULL,
  `PT_PlayOff2` smallint DEFAULT NULL,
  PRIMARY KEY (`TorneoId`,`ClubId`,`EquipoId`),
  KEY `ITORNEOCLUB1` (`ClubId`,`EquipoId`,`TorneoId`),
  KEY `PT` (`PT`,`DF_1`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `usuario` */

DROP TABLE IF EXISTS `usuario`;

CREATE TABLE `usuario` (
  `Usuario` mediumint NOT NULL AUTO_INCREMENT,
  `UsuarioNombre` char(20) NOT NULL,
  `UsuarioDetalle` char(50) NOT NULL,
  `UsuarioPass` char(20) NOT NULL,
  `UsuarioTipo` smallint NOT NULL,
  `UsuarioSubComision` smallint DEFAULT NULL,
  PRIMARY KEY (`Usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=49 DEFAULT CHARSET=latin1;

/*Table structure for table `usuario_auth` */

DROP TABLE IF EXISTS `usuario_auth`;

CREATE TABLE `usuario_auth` (
  `Usuario` mediumint NOT NULL,
  `PassHash` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `Rol` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'usuario',
  `Activo` tinyint(1) NOT NULL DEFAULT '1',
  `UpdatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`Usuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
