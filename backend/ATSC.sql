/*
SQLyog Community Edition- MySQL GUI v5.22a
Host - 5.5.2-m2-community : Database - atsc
*********************************************************************
Server version : 5.5.2-m2-community
*/

/*!40101 SET NAMES utf8 */;

/*!40101 SET SQL_MODE=''*/;

create database if not exists `atsc`;

USE `atsc`;

/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;

/*Table structure for table `archivo` */

DROP TABLE IF EXISTS `archivo`;

CREATE TABLE `archivo` (
  `ArchivoId` bigint(20) NOT NULL AUTO_INCREMENT,
  `ArchivoBlob` longblob NOT NULL,
  `ArchivoNombre` char(40) NOT NULL,
  `ArchivoExtension` char(20) NOT NULL,
  `ArchivoNro` bigint(20) NOT NULL,
  PRIMARY KEY (`ArchivoId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `asistencia` */

DROP TABLE IF EXISTS `asistencia`;

CREATE TABLE `asistencia` (
  `AsistenciaId` bigint(20) NOT NULL AUTO_INCREMENT,
  `AsistenciaDT` bigint(20) NOT NULL,
  `AsistenciaAC` bigint(20) NOT NULL,
  `AsistenciaPF` bigint(20) NOT NULL,
  `TipoCategoriaId` smallint(6) NOT NULL,
  `AsistenciaFecha` date NOT NULL,
  `AsistenciaHoraInicio` char(20) NOT NULL,
  `AsistenciaHoraFin` char(20) NOT NULL,
  `Usuario` mediumint(9) DEFAULT NULL,
  PRIMARY KEY (`AsistenciaId`),
  KEY `IASISTENCIA1` (`TipoCategoriaId`),
  KEY `IASISTENCIA2` (`Usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=1825 DEFAULT CHARSET=latin1;

/*Table structure for table `asistencialevel1` */

DROP TABLE IF EXISTS `asistencialevel1`;

CREATE TABLE `asistencialevel1` (
  `AsistenciaId` bigint(20) NOT NULL,
  `PersonaId` bigint(20) NOT NULL,
  PRIMARY KEY (`AsistenciaId`,`PersonaId`),
  KEY `IASISTENCIALEVEL11` (`PersonaId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `camiseta` */

DROP TABLE IF EXISTS `camiseta`;

CREATE TABLE `camiseta` (
  `CamisetaId` bigint(20) NOT NULL AUTO_INCREMENT,
  `CamisetaNombre` char(20) NOT NULL,
  `TipoCategoriaId` smallint(6) DEFAULT NULL,
  `CamisetaResponsable` bigint(20) NOT NULL,
  `CamisetaMarca` char(50) NOT NULL,
  `CamisetaTipo` smallint(6) NOT NULL,
  `CamisetaFoto` longblob NOT NULL,
  `CamisetaSerial` bigint(20) NOT NULL,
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
  `CamisetaId` bigint(20) NOT NULL,
  `CamisetaNumeroId` bigint(20) NOT NULL,
  `CamisetaNro` smallint(6) NOT NULL,
  `CamisetaEstado` char(30) NOT NULL,
  `CamisetaPecho` smallint(6) NOT NULL,
  `CamisetaPantalon` smallint(6) NOT NULL,
  PRIMARY KEY (`CamisetaId`,`CamisetaNumeroId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `categoria` */

DROP TABLE IF EXISTS `categoria`;

CREATE TABLE `categoria` (
  `CategoriaId` smallint(6) NOT NULL AUTO_INCREMENT,
  `CategoriaNombre` char(20) NOT NULL,
  `CategoriaDT` bigint(20) NOT NULL,
  `CategoriaAC` bigint(20) NOT NULL,
  `CategoriaPF` bigint(20) NOT NULL,
  `CategoriaClase` char(10) NOT NULL,
  `CategoriaEstado` smallint(6) NOT NULL,
  `CategoriaFecha` date NOT NULL,
  `CategoriaHasta` char(10) NOT NULL,
  `CategoriaDetalle` char(100) NOT NULL,
  `CategoriaDL` bigint(20) NOT NULL,
  `CategoriaClub` char(100) NOT NULL,
  `CategoriaTorneo` char(20) NOT NULL,
  `TipoCategoriaId` smallint(6) NOT NULL,
  `CategoriaFEFUSA` smallint(6) NOT NULL,
  `CategoriaLetra` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`CategoriaId`),
  KEY `ICATEGORIA1` (`TipoCategoriaId`)
) ENGINE=InnoDB AUTO_INCREMENT=57 DEFAULT CHARSET=latin1;

/*Table structure for table `categoriajugador` */

DROP TABLE IF EXISTS `categoriajugador`;

CREATE TABLE `categoriajugador` (
  `CategoriaId` smallint(6) NOT NULL,
  `PersonaId` bigint(20) NOT NULL,
  `PuestoId` smallint(6) DEFAULT NULL,
  `JugadorOrigen` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`CategoriaId`,`PersonaId`),
  KEY `ICATEGORIAJUGADOR1` (`PersonaId`),
  KEY `ICATEGORIAJUGADOR3` (`PuestoId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `club` */

DROP TABLE IF EXISTS `club`;

CREATE TABLE `club` (
  `ClubId` bigint(20) NOT NULL AUTO_INCREMENT,
  `ClubNombre` char(40) NOT NULL,
  `ClubDireccion` varchar(500) NOT NULL,
  PRIMARY KEY (`ClubId`)
) ENGINE=InnoDB AUTO_INCREMENT=261 DEFAULT CHARSET=latin1;

/*Table structure for table `clubequipo` */

DROP TABLE IF EXISTS `clubequipo`;

CREATE TABLE `clubequipo` (
  `ClubId` bigint(20) NOT NULL,
  `EquipoId` mediumint(9) NOT NULL,
  `ClubEscudo` char(20) NOT NULL,
  PRIMARY KEY (`ClubId`,`EquipoId`),
  KEY `ICLUBEQUIPO2` (`EquipoId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `comprobante` */

DROP TABLE IF EXISTS `comprobante`;

CREATE TABLE `comprobante` (
  `ComprobanteId` int(11) NOT NULL AUTO_INCREMENT,
  `ComprobanteFecha` date NOT NULL,
  `ComprobanteMonto` decimal(11,2) NOT NULL,
  `ComprobanteTipo` char(100) NOT NULL,
  `ComprobanteDetalle` char(100) NOT NULL,
  `ComprobanteSuma` smallint(6) NOT NULL,
  PRIMARY KEY (`ComprobanteId`)
) ENGINE=InnoDB AUTO_INCREMENT=76 DEFAULT CHARSET=latin1;

/*Table structure for table `equipo` */

DROP TABLE IF EXISTS `equipo`;

CREATE TABLE `equipo` (
  `EquipoId` mediumint(9) NOT NULL AUTO_INCREMENT,
  `EquipoNombre` char(40) NOT NULL,
  `EquipoCampeonato` bigint(20) DEFAULT NULL,
  PRIMARY KEY (`EquipoId`)
) ENGINE=InnoDB AUTO_INCREMENT=311 DEFAULT CHARSET=latin1;

/*Table structure for table `fnacimiento` */

DROP TABLE IF EXISTS `fnacimiento`;

CREATE TABLE `fnacimiento` (
  `FNacimientoId` bigint(20) NOT NULL AUTO_INCREMENT,
  `PersonaId` bigint(20) NOT NULL,
  `FNacimientoDia` smallint(6) NOT NULL,
  `FNacimientoMes` smallint(6) NOT NULL,
  PRIMARY KEY (`FNacimientoId`),
  KEY `IFNACIMIENTO2` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=5856 DEFAULT CHARSET=latin1;

/*Table structure for table `logs` */

DROP TABLE IF EXISTS `logs`;

CREATE TABLE `logs` (
  `LogsId` bigint(20) NOT NULL AUTO_INCREMENT,
  `Usuario` mediumint(9) NOT NULL,
  `LogsFecha` datetime NOT NULL,
  `LogsEvento` char(20) NOT NULL,
  PRIMARY KEY (`LogsId`),
  KEY `ILOGS1` (`Usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=8240 DEFAULT CHARSET=latin1;

/*Table structure for table `mensaje` */

DROP TABLE IF EXISTS `mensaje`;

CREATE TABLE `mensaje` (
  `MensajeId` mediumint(9) NOT NULL,
  `MensajeLinea1` char(60) NOT NULL,
  `MensajeLinea2` char(60) NOT NULL,
  `MensajeLinea3` char(60) NOT NULL,
  PRIMARY KEY (`MensajeId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `nota` */

DROP TABLE IF EXISTS `nota`;

CREATE TABLE `nota` (
  `NotaId` bigint(20) NOT NULL AUTO_INCREMENT,
  `NotaFecha` date NOT NULL,
  `Usuario` mediumint(9) NOT NULL,
  `UsuLogin` char(20) NOT NULL,
  `NotaNombre` char(50) NOT NULL,
  `NotaDetalle` varchar(500) NOT NULL,
  `NotaImagen` smallint(6) NOT NULL,
  PRIMARY KEY (`NotaId`),
  KEY `INOTA1` (`Usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=latin1;

/*Table structure for table `observaciones` */

DROP TABLE IF EXISTS `observaciones`;

CREATE TABLE `observaciones` (
  `ObservacionesId` int(11) NOT NULL AUTO_INCREMENT,
  `ObservacionesFecha` date NOT NULL,
  `ObservacionesTexto` char(100) NOT NULL,
  PRIMARY KEY (`ObservacionesId`)
) ENGINE=InnoDB AUTO_INCREMENT=157 DEFAULT CHARSET=latin1;

/*Table structure for table `parametros` */

DROP TABLE IF EXISTS `parametros`;

CREATE TABLE `parametros` (
  `ParametrosId` smallint(6) NOT NULL AUTO_INCREMENT,
  `ParametrosNombre` char(50) NOT NULL,
  `ParametrosValor` char(200) NOT NULL,
  `ParametrosHtml` text NOT NULL,
  PRIMARY KEY (`ParametrosId`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=latin1;

/*Table structure for table `partido` */

DROP TABLE IF EXISTS `partido`;

CREATE TABLE `partido` (
  `PartidoId` bigint(20) NOT NULL AUTO_INCREMENT,
  `PartidoFecha` datetime NOT NULL,
  `PartidoFechaNro` smallint(6) NOT NULL,
  `TorneoId` bigint(20) NOT NULL,
  `EquipoIdLocal` smallint(6) NOT NULL,
  `PartidoLocal` smallint(6) NOT NULL,
  `EquipoIdVisitante` smallint(6) NOT NULL,
  `PartidoVisitante` smallint(6) NOT NULL,
  `PartidoCerrado` smallint(6) NOT NULL,
  `PartidoVideo` varchar(400) DEFAULT NULL,
  `PartidoFoto` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`PartidoId`),
  KEY `IPARTIDO1` (`TorneoId`),
  KEY `PartidoCerrado` (`PartidoCerrado`)
) ENGINE=InnoDB AUTO_INCREMENT=19502 DEFAULT CHARSET=latin1;

/*Table structure for table `partidoplantel` */

DROP TABLE IF EXISTS `partidoplantel`;

CREATE TABLE `partidoplantel` (
  `PartidoId` bigint(20) NOT NULL,
  `PlantelId` smallint(6) NOT NULL,
  `PersonaId` bigint(20) NOT NULL,
  `PlantelGol` smallint(6) NOT NULL,
  `PlantelAmarilla` smallint(6) NOT NULL,
  `PlantelAzul` smallint(6) NOT NULL,
  `PlantelNroCamiseta` smallint(6) NOT NULL,
  `PlantelFalta` smallint(6) NOT NULL,
  `PlantelSuspendido` smallint(6) NOT NULL,
  `PlantelCapitan` smallint(6) DEFAULT NULL,
  `Plantel_PT_Inicio` smallint(6) DEFAULT NULL,
  `Plantel_PT_Fin` smallint(6) DEFAULT NULL,
  `Plantel_ST_Inicio` smallint(6) DEFAULT NULL,
  `Plantel_ST_Fin` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`PartidoId`,`PlantelId`),
  UNIQUE KEY `UIPARTIDOPLANTEL` (`PartidoId`,`PersonaId`),
  KEY `IPARTIDOPLANTEL2` (`PersonaId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `pase` */

DROP TABLE IF EXISTS `pase`;

CREATE TABLE `pase` (
  `PaseId` bigint(20) NOT NULL AUTO_INCREMENT,
  `PaseFecha` date NOT NULL,
  `PersonaId` bigint(20) NOT NULL,
  `PaseClubOrigen` bigint(20) NOT NULL,
  `PaseClubDestino` bigint(20) NOT NULL,
  `PaseMonto` decimal(9,2) NOT NULL,
  `PaseCtaCte` smallint(6) NOT NULL,
  `PaseObservacion` varchar(400) NOT NULL,
  `PaseFirma` char(40) NOT NULL,
  `PaseImagen` smallint(6) NOT NULL,
  `PaseCtaCte2` smallint(6) NOT NULL,
  PRIMARY KEY (`PaseId`),
  KEY `IPASE1` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=191 DEFAULT CHARSET=latin1;

/*Table structure for table `persona` */

DROP TABLE IF EXISTS `persona`;

CREATE TABLE `persona` (
  `PersonaId` bigint(20) NOT NULL AUTO_INCREMENT,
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
  `PersonaDocumento` int(11) NOT NULL,
  `PersonaEstado` smallint(6) NOT NULL,
  `PersonaNroCarnet` int(11) NOT NULL,
  `PersonaCarnet` smallint(6) NOT NULL,
  `PersonaFoto` longblob,
  `PersonaFotoNombre` char(100) DEFAULT NULL,
  `PersonaFotoExtension` char(20) DEFAULT NULL,
  `PersonaAsistencia` smallint(6) DEFAULT NULL,
  `PersonaCompleto` char(100) DEFAULT NULL,
  `PersonaMail` char(100) DEFAULT NULL,
  `PersonaMail2` char(100) DEFAULT NULL,
  `PersonaNSocio` int(11) DEFAULT NULL,
  PRIMARY KEY (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=838 DEFAULT CHARSET=latin1;

/*Table structure for table `personacuota` */

DROP TABLE IF EXISTS `personacuota`;

CREATE TABLE `personacuota` (
  `PersonaId` bigint(20) NOT NULL,
  `CuotaAnio` smallint(6) NOT NULL,
  `CuotaMes` smallint(6) NOT NULL,
  `CuotaFecha` date NOT NULL,
  `CuotaMonto` mediumint(10) NOT NULL,
  PRIMARY KEY (`PersonaId`,`CuotaAnio`,`CuotaMes`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `personalevel1` */

DROP TABLE IF EXISTS `personalevel1`;

CREATE TABLE `personalevel1` (
  `PersonaId` bigint(20) NOT NULL,
  `TipoPersonaId` smallint(6) NOT NULL,
  PRIMARY KEY (`PersonaId`,`TipoPersonaId`),
  KEY `IPERSONALEVEL11` (`TipoPersonaId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `personalevel2` */

DROP TABLE IF EXISTS `personalevel2`;

CREATE TABLE `personalevel2` (
  `PersonaId` bigint(20) NOT NULL,
  `HabilitadoFecha` smallint(6) NOT NULL,
  `Foto_Perfil` smallint(6) NOT NULL,
  `Foto_DNI_Frente` smallint(6) NOT NULL,
  `Foto_DNI_Dorso` smallint(6) NOT NULL,
  `Pago_Derecho` smallint(6) NOT NULL,
  `Pago_Carnet` smallint(6) NOT NULL,
  `Ficha_Medica` smallint(6) NOT NULL,
  PRIMARY KEY (`PersonaId`,`HabilitadoFecha`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `puesto` */

DROP TABLE IF EXISTS `puesto`;

CREATE TABLE `puesto` (
  `PuestoId` smallint(6) NOT NULL AUTO_INCREMENT,
  `PuestoNombre` char(20) NOT NULL,
  PRIMARY KEY (`PuestoId`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalarchivo` */

DROP TABLE IF EXISTS `temporalarchivo`;

CREATE TABLE `temporalarchivo` (
  `TemporalArchivoId` bigint(20) NOT NULL AUTO_INCREMENT,
  `TemporalArchivoNIndice` bigint(20) NOT NULL,
  `TemporalArchivoNombre` char(200) NOT NULL,
  PRIMARY KEY (`TemporalArchivoId`)
) ENGINE=InnoDB AUTO_INCREMENT=6352 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalasistencia` */

DROP TABLE IF EXISTS `temporalasistencia`;

CREATE TABLE `temporalasistencia` (
  `TemporalAsistenciaId` bigint(20) NOT NULL AUTO_INCREMENT,
  `PersonaId` bigint(20) NOT NULL,
  `TemporalAsistencia01` smallint(6) NOT NULL,
  `TemporalAsistencia02` smallint(6) NOT NULL,
  `TemporalAsistencia03` smallint(6) NOT NULL,
  `TemporalAsistencia04` smallint(6) NOT NULL,
  `TemporalAsistencia05` smallint(6) NOT NULL,
  `TemporalAsistencia06` smallint(6) NOT NULL,
  `TemporalAsistencia07` smallint(6) NOT NULL,
  `TemporalAsistencia08` smallint(6) NOT NULL,
  `TemporalAsistencia09` smallint(6) NOT NULL,
  `TemporalAsistencia10` smallint(6) NOT NULL,
  `TemporalAsistencia11` smallint(6) NOT NULL,
  `TemporalAsistencia12` smallint(6) NOT NULL,
  `TemporalAsistencia01_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia02_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia03_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia04_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia05_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia06_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia07_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia08_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia09_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia10_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia11_Pago` smallint(6) NOT NULL,
  `TemporalAsistencia12_Pago` smallint(6) NOT NULL,
  `TemporalAsistenciaTipoCategori` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`TemporalAsistenciaId`),
  KEY `ITEMPORALASISTENCIA1` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=908534 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalctacte` */

DROP TABLE IF EXISTS `temporalctacte`;

CREATE TABLE `temporalctacte` (
  `TemporalCtaCteId` int(11) NOT NULL AUTO_INCREMENT,
  `TemporalCtaCteFecha` date NOT NULL,
  `TemporalCtaCteTipo` char(100) NOT NULL,
  `TemporalCtaCteDetalle` char(100) NOT NULL,
  `TemporalCtaCteMonto` decimal(11,2) DEFAULT NULL,
  `TemporalCtaCteDebeHaber` smallint(6) NOT NULL,
  PRIMARY KEY (`TemporalCtaCteId`)
) ENGINE=InnoDB AUTO_INCREMENT=6513 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalequipo` */

DROP TABLE IF EXISTS `temporalequipo`;

CREATE TABLE `temporalequipo` (
  `TemporalEquipoId` smallint(6) NOT NULL AUTO_INCREMENT,
  `EquipoId` mediumint(9) NOT NULL,
  `TemporalEquipoNIndice` smallint(6) NOT NULL,
  PRIMARY KEY (`TemporalEquipoId`),
  UNIQUE KEY `UIEQUIPO` (`EquipoId`)
) ENGINE=InnoDB AUTO_INCREMENT=174 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalgeneral` */

DROP TABLE IF EXISTS `temporalgeneral`;

CREATE TABLE `temporalgeneral` (
  `TemporalGeneralId` bigint(20) NOT NULL AUTO_INCREMENT,
  `TemporalGeneralEquipoId` mediumint(9) NOT NULL,
  `TemporalGeneralEquipoNombre` char(40) NOT NULL,
  `TemporalGeneralPT` smallint(6) NOT NULL,
  `TemporalGeneralC15PT` smallint(6) NOT NULL,
  `TemporalGeneralC15PJ` smallint(6) NOT NULL,
  `TemporalGeneralC17PT` smallint(6) NOT NULL,
  `TemporalGeneralC17PJ` smallint(6) NOT NULL,
  `TemporalGeneralC20PT` smallint(6) NOT NULL,
  `TemporalGeneralC20PJ` smallint(6) NOT NULL,
  `TemporalGeneralPlatOff_1` smallint(6) NOT NULL,
  `TemporalGeneralPlayOff_2` smallint(6) NOT NULL,
  `TemporalGeneralCategoria` char(20) NOT NULL,
  `TemporalGeneralCampeon` smallint(6) NOT NULL,
  PRIMARY KEY (`TemporalGeneralId`),
  KEY `ORDEN` (`TemporalGeneralPT`)
) ENGINE=InnoDB AUTO_INCREMENT=5071 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalgoleador` */

DROP TABLE IF EXISTS `temporalgoleador`;

CREATE TABLE `temporalgoleador` (
  `TemporalGoleadorId` bigint(20) NOT NULL AUTO_INCREMENT,
  `PersonaId` bigint(20) NOT NULL,
  `TemporalGoleadorCantidad` bigint(20) NOT NULL,
  `TemporalGoleadorC15` bigint(20) NOT NULL,
  `TemporalGoleadorC17` bigint(20) NOT NULL,
  `TemporalGoleadorC20` bigint(20) NOT NULL,
  `TemporalGoleadorPrimera` bigint(20) NOT NULL,
  `TemporalGoleadorPartidos` bigint(20) NOT NULL,
  PRIMARY KEY (`TemporalGoleadorId`),
  KEY `ITEMPORALGOLEADOR1` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=latin1 ROW_FORMAT=DYNAMIC;

/*Table structure for table `temporalgoleadorlevel1` */

DROP TABLE IF EXISTS `temporalgoleadorlevel1`;

CREATE TABLE `temporalgoleadorlevel1` (
  `TemporalGoleadorId` smallint(6) NOT NULL,
  `EquipoId` mediumint(9) NOT NULL,
  `TemporalGolCantidad` smallint(6) NOT NULL,
  PRIMARY KEY (`TemporalGoleadorId`,`EquipoId`),
  KEY `ITEMPORALGOLEADORLEVEL11` (`EquipoId`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `temporalgoleadorlevel2` */

DROP TABLE IF EXISTS `temporalgoleadorlevel2`;

CREATE TABLE `temporalgoleadorlevel2` (
  `TemporalGoleadorId` smallint(6) NOT NULL,
  `Fecha` smallint(6) NOT NULL,
  `FechaCantidad` bigint(20) NOT NULL,
  `FechaGol` bigint(20) NOT NULL,
  PRIMARY KEY (`TemporalGoleadorId`,`Fecha`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `temporalplantel` */

DROP TABLE IF EXISTS `temporalplantel`;

CREATE TABLE `temporalplantel` (
  `TemporalPlantelId` bigint(20) NOT NULL AUTO_INCREMENT,
  `PersonaId` bigint(20) NOT NULL,
  `TemporalPlantelPJ` smallint(6) NOT NULL,
  `TemporalPlantelGol` smallint(6) NOT NULL,
  `TemporalPlantelAm` smallint(6) NOT NULL,
  `TemporalPlantelAz` smallint(6) NOT NULL,
  `TemporalPlantelFalta` smallint(6) NOT NULL,
  `TemporalPlantelSuspendido` smallint(6) NOT NULL,
  `TemporalPlantelEquipoNombre` char(40) NOT NULL,
  `TemporalPlantel_PT_Inicio` smallint(6) DEFAULT NULL,
  `TemporalPlantel_PT_Fin` smallint(6) DEFAULT NULL,
  `TemporalPlantel_ST_Inicio` smallint(6) DEFAULT NULL,
  `TemporalPlantel_ST_Fin` smallint(6) DEFAULT NULL,
  `TemporalPlantelCumplio` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`TemporalPlantelId`),
  KEY `ITEMPORALPLANTEL1` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=8525 DEFAULT CHARSET=latin1;

/*Table structure for table `temporalplanteljugador` */

DROP TABLE IF EXISTS `temporalplanteljugador`;

CREATE TABLE `temporalplanteljugador` (
  `TemporalPlantelJugadorId` bigint(20) NOT NULL AUTO_INCREMENT,
  `PersonaId` bigint(20) NOT NULL,
  `TorneoId` bigint(20) NOT NULL,
  `TemporalPlantelJugadorPJ` smallint(6) NOT NULL,
  `TemporalPlantelJugadorGol` smallint(6) NOT NULL,
  `TemporalPlantelJugadorAz` smallint(6) NOT NULL,
  `TemporalPlantelJugadorFalta` smallint(6) NOT NULL,
  `TemporalPlantelJugadorAm` smallint(6) NOT NULL,
  PRIMARY KEY (`TemporalPlantelJugadorId`),
  KEY `ITEMPORALPLANTELJUGADOR1` (`TorneoId`),
  KEY `ITEMPORALPLANTELJUGADOR2` (`PersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=latin1;

/*Table structure for table `tipocategoria` */

DROP TABLE IF EXISTS `tipocategoria`;

CREATE TABLE `tipocategoria` (
  `TipoCategoriaId` smallint(6) NOT NULL AUTO_INCREMENT,
  `TipoCategoriaNombre` char(20) NOT NULL,
  PRIMARY KEY (`TipoCategoriaId`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=latin1;

/*Table structure for table `tipopersona` */

DROP TABLE IF EXISTS `tipopersona`;

CREATE TABLE `tipopersona` (
  `TipoPersonaId` smallint(6) NOT NULL AUTO_INCREMENT,
  `TipoPersonaNombre` char(30) NOT NULL,
  PRIMARY KEY (`TipoPersonaId`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=latin1;

/*Table structure for table `torneo` */

DROP TABLE IF EXISTS `torneo`;

CREATE TABLE `torneo` (
  `TorneoId` bigint(20) NOT NULL AUTO_INCREMENT,
  `TorneoNombre` char(20) NOT NULL,
  `TorneoFecha` char(4) NOT NULL,
  `TipoCategoriaId` smallint(6) NOT NULL,
  `TorneoCampeon` mediumint(9) DEFAULT '0',
  `TorneoEquipoCant` smallint(6) DEFAULT '0',
  `TorneoZona` smallint(6) DEFAULT '0',
  `TorneoEstado` smallint(6) DEFAULT '0',
  `TorneoCantFecha` smallint(6) DEFAULT NULL,
  `TorneoFase` smallint(6) DEFAULT NULL,
  `TorneoCampeon2` mediumint(9) DEFAULT NULL,
  `TorneoCampeon1` mediumint(9) DEFAULT NULL,
  `TorneoCopa` smallint(6) DEFAULT NULL,
  `TorneoId2` bigint(20) DEFAULT NULL,
  `TorneoId3` bigint(20) DEFAULT NULL,
  `TorneoTipo` smallint(6) DEFAULT '0',
  PRIMARY KEY (`TorneoId`),
  KEY `ITORNEO1` (`TipoCategoriaId`)
) ENGINE=InnoDB AUTO_INCREMENT=148 DEFAULT CHARSET=latin1;

/*Table structure for table `torneoclub` */

DROP TABLE IF EXISTS `torneoclub`;

CREATE TABLE `torneoclub` (
  `TorneoId` bigint(20) NOT NULL,
  `ClubId` bigint(20) NOT NULL,
  `EquipoId` mediumint(9) NOT NULL,
  `PJ` smallint(6) DEFAULT NULL,
  `G` smallint(6) DEFAULT NULL,
  `E` smallint(6) DEFAULT NULL,
  `P` smallint(6) DEFAULT NULL,
  `GF` smallint(6) DEFAULT NULL,
  `GC` smallint(6) DEFAULT NULL,
  `PT` smallint(6) DEFAULT NULL,
  `ClubZona` char(3) DEFAULT NULL,
  `DF_1` smallint(6) DEFAULT NULL,
  `ClubCopa` smallint(6) DEFAULT NULL,
  `PT_PlayOff1` smallint(6) DEFAULT NULL,
  `PT_PlayOff2` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`TorneoId`,`ClubId`,`EquipoId`),
  KEY `ITORNEOCLUB1` (`ClubId`,`EquipoId`,`TorneoId`),
  KEY `PT` (`PT`,`DF_1`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `ultniveles` */

DROP TABLE IF EXISTS `ultniveles`;

CREATE TABLE `ultniveles` (
  `MenuPKey` smallint(6) NOT NULL,
  `MenuSKey` smallint(6) NOT NULL,
  `MenuTKey` smallint(6) NOT NULL,
  `MenuTTxt` char(35) NOT NULL,
  `MenuTDsc` char(60) NOT NULL,
  `MenuTUrl` varchar(300) DEFAULT NULL,
  `MenuTOrd` smallint(6) NOT NULL,
  `MenuADIMG` char(250) DEFAULT NULL,
  `MenuAD` smallint(6) DEFAULT NULL,
  `MenuTModulo` smallint(6) NOT NULL,
  `MenuADPosicion` smallint(6) DEFAULT NULL,
  `MenuADObs` varchar(200) DEFAULT NULL,
  `MenuTMigrado` smallint(6) DEFAULT NULL,
  `MenuTUrl2` varchar(300) DEFAULT NULL,
  `MenuADIcono` char(40) DEFAULT NULL,
  PRIMARY KEY (`MenuPKey`,`MenuSKey`,`MenuTKey`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `ultniveles1` */

DROP TABLE IF EXISTS `ultniveles1`;

CREATE TABLE `ultniveles1` (
  `MenuPKey` smallint(6) NOT NULL,
  `MenuSKey` smallint(6) NOT NULL,
  `MenuTKey` smallint(6) NOT NULL,
  `MenuCKey` smallint(6) NOT NULL,
  `MenuCTxt` char(35) NOT NULL,
  `MenuCDsc` char(60) NOT NULL,
  `MenuCUrl` char(100) NOT NULL,
  `MenuCOrd` smallint(6) NOT NULL,
  `MenuADIMG1` char(250) DEFAULT NULL,
  `MenuAD1` smallint(6) DEFAULT NULL,
  `MenuCModulo` smallint(6) NOT NULL,
  `MenuAD1Obs` varchar(200) DEFAULT NULL,
  `MenuAD1Posicion` smallint(6) DEFAULT NULL,
  `MenuCMigrado` smallint(6) DEFAULT NULL,
  `MenuCUrl2` char(100) DEFAULT NULL,
  PRIMARY KEY (`MenuPKey`,`MenuSKey`,`MenuTKey`,`MenuCKey`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;

/*Table structure for table `usuario` */

DROP TABLE IF EXISTS `usuario`;

CREATE TABLE `usuario` (
  `Usuario` mediumint(9) NOT NULL AUTO_INCREMENT,
  `UsuarioNombre` char(20) NOT NULL,
  `UsuarioDetalle` char(50) NOT NULL,
  `UsuarioPass` char(20) NOT NULL,
  `UsuarioTipo` smallint(6) NOT NULL,
  `UsuarioSubComision` smallint(6) DEFAULT NULL,
  PRIMARY KEY (`Usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=43 DEFAULT CHARSET=latin1;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
