-- MySQL Workbench Forward Engineering

SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema mydb
-- -----------------------------------------------------
-- -----------------------------------------------------
-- Schema gym360_db
-- -----------------------------------------------------

-- -----------------------------------------------------
-- Schema gym360_db
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `gym360_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci ;
USE `gym360_db` ;

-- -----------------------------------------------------
-- Table `gym360_db`.`personas`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`personas` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(100) NOT NULL,
  `apellido` VARCHAR(100) NOT NULL,
  `email` VARCHAR(255) NULL DEFAULT NULL,
  `telefono` VARCHAR(20) NULL DEFAULT NULL,
  `fecha_nacimiento` DATE NULL DEFAULT NULL,
  `genero` ENUM('M', 'F', 'Otro') NULL DEFAULT NULL,
  `direccion` TEXT NULL DEFAULT NULL,
  `dni` VARCHAR(20) NULL DEFAULT NULL,
  `fecha_creacion` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `activo` TINYINT(1) NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `email` (`email` ASC) VISIBLE)
ENGINE = InnoDB
AUTO_INCREMENT = 40
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`sucursales`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`sucursales` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(100) NOT NULL,
  `direccion` TEXT NOT NULL,
  `telefono` VARCHAR(20) NULL DEFAULT NULL,
  `email` VARCHAR(255) NULL DEFAULT NULL,
  `capacidad_maxima` INT NOT NULL,
  `fecha_apertura` DATE NULL DEFAULT NULL,
  `activa` TINYINT(1) NULL DEFAULT '1',
  `fecha_creacion` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 5
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`administradores`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`administradores` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `persona_id` INT NOT NULL,
  `sucursal_id` INT NOT NULL,
  `area` VARCHAR(100) NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  INDEX `persona_id` (`persona_id` ASC) VISIBLE,
  INDEX `sucursal_id` (`sucursal_id` ASC) VISIBLE,
  CONSTRAINT `administradores_ibfk_1`
    FOREIGN KEY (`persona_id`)
    REFERENCES `gym360_db`.`personas` (`id`),
  CONSTRAINT `administradores_ibfk_2`
    FOREIGN KEY (`sucursal_id`)
    REFERENCES `gym360_db`.`sucursales` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 2
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`miembros`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`miembros` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `numero_miembro` VARCHAR(20) NULL DEFAULT NULL,
  `fecha_registro` DATE NOT NULL,
  `activo` TINYINT(1) NULL DEFAULT '1',
  `sucursal_id` INT NOT NULL,
  `persona_id` INT NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `numero_miembro` (`numero_miembro` ASC) VISIBLE,
  INDEX `sucursal_id` (`sucursal_id` ASC) VISIBLE,
  CONSTRAINT `miembros_ibfk_1`
    FOREIGN KEY (`sucursal_id`)
    REFERENCES `gym360_db`.`sucursales` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 31
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`asistencias`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`asistencias` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `miembro_id` INT NOT NULL,
  `sucursal_id` INT NOT NULL,
  `fecha_entrada` TIMESTAMP NOT NULL,
  `fecha_salida` TIMESTAMP NULL DEFAULT NULL,
  `duracion_minutos` INT NULL DEFAULT NULL,
  `fecha_creacion` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `miembro_id` (`miembro_id` ASC) VISIBLE,
  INDEX `sucursal_id` (`sucursal_id` ASC) VISIBLE,
  INDEX `idx_asistencias_fecha` (`fecha_entrada` ASC) VISIBLE,
  CONSTRAINT `asistencias_ibfk_1`
    FOREIGN KEY (`miembro_id`)
    REFERENCES `gym360_db`.`miembros` (`id`),
  CONSTRAINT `asistencias_ibfk_2`
    FOREIGN KEY (`sucursal_id`)
    REFERENCES `gym360_db`.`sucursales` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 61
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`tipos_clases`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`tipos_clases` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(100) NOT NULL,
  `descripcion` TEXT NULL DEFAULT NULL,
  `duracion_minutos` INT NOT NULL,
  `capacidad_maxima` INT NOT NULL,
  `activo` TINYINT(1) NULL DEFAULT '1',
  PRIMARY KEY (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 7
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`entrenadores`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`entrenadores` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `especialidades` TEXT NULL DEFAULT NULL,
  `certificaciones` TEXT NULL DEFAULT NULL,
  `fecha_contratacion` DATE NULL DEFAULT NULL,
  `salario_base` DECIMAL(10,2) NULL DEFAULT NULL,
  `activo` TINYINT(1) NULL DEFAULT '1',
  `sucursal_id` INT NULL DEFAULT NULL,
  `persona_id` INT NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `sucursal_id` (`sucursal_id` ASC) VISIBLE,
  INDEX `fk_entrenadores_persona` (`persona_id` ASC) VISIBLE,
  CONSTRAINT `entrenadores_ibfk_1`
    FOREIGN KEY (`sucursal_id`)
    REFERENCES `gym360_db`.`sucursales` (`id`),
  CONSTRAINT `fk_entrenadores_persona`
    FOREIGN KEY (`persona_id`)
    REFERENCES `gym360_db`.`personas` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 7
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`clases`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`clases` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `tipo_clase_id` INT NOT NULL,
  `entrenador_id` INT NOT NULL,
  `sucursal_id` INT NOT NULL,
  `fecha` DATE NOT NULL,
  `hora_inicio` TIME NOT NULL,
  `hora_fin` TIME NOT NULL,
  `capacidad_maxima` INT NOT NULL,
  `inscritos_actuales` INT NULL DEFAULT '0',
  `estado` ENUM('programada', 'en_curso', 'completada', 'cancelada') NULL DEFAULT 'programada',
  `fecha_creacion` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `tipo_clase_id` (`tipo_clase_id` ASC) VISIBLE,
  INDEX `entrenador_id` (`entrenador_id` ASC) VISIBLE,
  INDEX `sucursal_id` (`sucursal_id` ASC) VISIBLE,
  INDEX `idx_clases_fecha` (`fecha` ASC) VISIBLE,
  CONSTRAINT `clases_ibfk_1`
    FOREIGN KEY (`tipo_clase_id`)
    REFERENCES `gym360_db`.`tipos_clases` (`id`),
  CONSTRAINT `clases_ibfk_2`
    FOREIGN KEY (`entrenador_id`)
    REFERENCES `gym360_db`.`entrenadores` (`id`),
  CONSTRAINT `clases_ibfk_3`
    FOREIGN KEY (`sucursal_id`)
    REFERENCES `gym360_db`.`sucursales` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 8
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`inscripciones_clases`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`inscripciones_clases` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `clase_id` INT NOT NULL,
  `miembro_id` INT NOT NULL,
  `fecha_inscripcion` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `asistio` TINYINT(1) NULL DEFAULT '0',
  `fecha_asistencia` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `unique_inscripcion` (`clase_id` ASC, `miembro_id` ASC) VISIBLE,
  INDEX `miembro_id` (`miembro_id` ASC) VISIBLE,
  INDEX `idx_inscripciones_asistio` (`asistio` ASC) VISIBLE,
  CONSTRAINT `inscripciones_clases_ibfk_1`
    FOREIGN KEY (`clase_id`)
    REFERENCES `gym360_db`.`clases` (`id`),
  CONSTRAINT `inscripciones_clases_ibfk_2`
    FOREIGN KEY (`miembro_id`)
    REFERENCES `gym360_db`.`miembros` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 162
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`planes_membresia`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`planes_membresia` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(100) NOT NULL,
  `descripcion` TEXT NULL DEFAULT NULL,
  `precio_mensual` DECIMAL(10,2) NOT NULL,
  `duracion_meses` INT NOT NULL,
  `acceso_clases` TINYINT(1) NULL DEFAULT '1',
  `acceso_equipos` TINYINT(1) NULL DEFAULT '1',
  `activo` TINYINT(1) NULL DEFAULT '1',
  `fecha_creacion` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 6
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`membresias`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`membresias` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `miembro_id` INT NOT NULL,
  `plan_id` INT NOT NULL,
  `sucursal_id` INT NOT NULL,
  `fecha_inicio` DATE NOT NULL,
  `fecha_fin` DATE NOT NULL,
  `precio_pagado` DECIMAL(10,2) NOT NULL DEFAULT '0.00',
  `estado` ENUM('activa', 'vencida', 'cancelada', 'suspendida') NULL DEFAULT 'activa',
  `fecha_creacion` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `miembro_id` (`miembro_id` ASC) VISIBLE,
  INDEX `plan_id` (`plan_id` ASC) VISIBLE,
  INDEX `sucursal_id` (`sucursal_id` ASC) VISIBLE,
  INDEX `idx_membresias_estado` (`estado` ASC) VISIBLE,
  INDEX `idx_membresias_fecha_inicio` (`fecha_inicio` ASC) VISIBLE,
  CONSTRAINT `membresias_ibfk_1`
    FOREIGN KEY (`miembro_id`)
    REFERENCES `gym360_db`.`miembros` (`id`),
  CONSTRAINT `membresias_ibfk_2`
    FOREIGN KEY (`plan_id`)
    REFERENCES `gym360_db`.`planes_membresia` (`id`),
  CONSTRAINT `membresias_ibfk_3`
    FOREIGN KEY (`sucursal_id`)
    REFERENCES `gym360_db`.`sucursales` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 71
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`pagos`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`pagos` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `membresia_id` INT NOT NULL,
  `monto` DECIMAL(10,2) NOT NULL,
  `fecha_pago` DATE NOT NULL,
  `fecha_vencimiento` DATE NOT NULL,
  `metodo_pago` ENUM('efectivo', 'tarjeta', 'transferencia', 'debito_automatico') NOT NULL,
  `estado` ENUM('pendiente', 'pagado', 'vencido', 'cancelado') NULL DEFAULT 'pendiente',
  `referencia_pago` VARCHAR(100) NULL DEFAULT NULL,
  `fecha_creacion` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `membresia_id` (`membresia_id` ASC) VISIBLE,
  INDEX `idx_pagos_estado` (`estado` ASC) VISIBLE,
  INDEX `idx_pagos_fecha_vencimiento` (`fecha_vencimiento` ASC) VISIBLE,
  CONSTRAINT `pagos_ibfk_1`
    FOREIGN KEY (`membresia_id`)
    REFERENCES `gym360_db`.`membresias` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 108
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`roles`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`roles` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE INDEX `nombre` (`nombre` ASC) VISIBLE)
ENGINE = InnoDB
AUTO_INCREMENT = 8
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`usuarios`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`usuarios` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `persona_id` INT NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `estado` TINYINT(1) NULL DEFAULT '1',
  `fecha_creacion` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `activo` TINYINT(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE INDEX `email` (`email` ASC) VISIBLE,
  INDEX `persona_id` (`persona_id` ASC) VISIBLE,
  CONSTRAINT `usuarios_ibfk_1`
    FOREIGN KEY (`persona_id`)
    REFERENCES `gym360_db`.`personas` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 10
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;


-- -----------------------------------------------------
-- Table `gym360_db`.`usuarios_roles`
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `gym360_db`.`usuarios_roles` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `usuario_id` INT NOT NULL,
  `rol_id` INT NOT NULL,
  PRIMARY KEY (`id`),
  INDEX `usuario_id` (`usuario_id` ASC) VISIBLE,
  INDEX `rol_id` (`rol_id` ASC) VISIBLE,
  CONSTRAINT `usuarios_roles_ibfk_1`
    FOREIGN KEY (`usuario_id`)
    REFERENCES `gym360_db`.`usuarios` (`id`),
  CONSTRAINT `usuarios_roles_ibfk_2`
    FOREIGN KEY (`rol_id`)
    REFERENCES `gym360_db`.`roles` (`id`))
ENGINE = InnoDB
AUTO_INCREMENT = 16
DEFAULT CHARACTER SET = utf8mb4
COLLATE = utf8mb4_0900_ai_ci;

USE `gym360_db`;

DELIMITER $$
USE `gym360_db`$$
CREATE
DEFINER=`root`@`localhost`
TRIGGER `gym360_db`.`before_insert_miembros`
BEFORE INSERT ON `gym360_db`.`miembros`
FOR EACH ROW
BEGIN
  IF NEW.numero_miembro IS NULL OR NEW.numero_miembro = '' THEN
    SET NEW.numero_miembro = CONCAT('M', LPAD((SELECT IFNULL(MAX(id),0) + 1 FROM miembros), 6, '0'));
  END IF;
END$$


DELIMITER ;

SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
