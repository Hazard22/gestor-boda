-- ============================================================================
-- ESQUEMA DE BASE DE DATOS: GESTIÓN DE BODA (MARIADB)
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. INVITADOS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS invitados (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    lado ENUM('Diana', 'Johan') NOT NULL,
    categoria ENUM('Hombre', 'Mujer', 'Niño', 'Sin identificar') NOT NULL DEFAULT 'Sin identificar',
    mesa_asignada VARCHAR(50) NULL,
    estatus_rsvp ENUM('Pendiente', 'Confirmado', 'Cancelado') NOT NULL DEFAULT 'Pendiente',
    token_rsvp VARCHAR(64) NULL UNIQUE COMMENT 'Para enlace único de confirmación en Fase 2',
    notas VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_invitados_filtro (lado, categoria, estatus_rsvp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. PROYECTOS Y KITS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS proyectos_kits (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL COMMENT 'Ej. Centro de mesa - Opción Luna, Tote Bags Mujeres',
    categoria VARCHAR(60) NOT NULL COMMENT 'Ej. Decoración, Recuerdos, Cortejo, Amenidades',
    grupo_comparativa VARCHAR(60) NULL COMMENT 'Agrupa opciones competidoras (ej. CENTROS_DE_MESA)',
    elegido TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = opción activa que impacta el presupuesto',
    modo_cantidad ENUM('MANUAL', 'DINAMICO_INVITADOS') NOT NULL DEFAULT 'MANUAL',
    cantidad_manual INT UNSIGNED NOT NULL DEFAULT 1,
    filtro_invitado_categoria ENUM('TODOS', 'Hombre', 'Mujer', 'Niño') NULL,
    filtro_invitado_estatus ENUM('ESTIMADOS', 'CONFIRMADOS') NULL DEFAULT 'ESTIMADOS',
    notas TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_kits_comparativa (grupo_comparativa, elegido)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. INSUMOS POR KIT
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS kit_insumos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    kit_id INT UNSIGNED NOT NULL,
    nombre_insumo VARCHAR(120) NOT NULL,
    precio_paquete DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    piezas_por_paquete INT UNSIGNED NOT NULL DEFAULT 1,
    piezas_requeridas_por_kit DECIMAL(8, 2) NOT NULL DEFAULT 1.00 COMMENT 'Ej. 2 tiras LED por centro de mesa',
    costo_envio DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_kit_insumos_kit
        FOREIGN KEY (kit_id) REFERENCES proyectos_kits(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_piezas_paquete CHECK (piezas_por_paquete > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. PRESUPUESTO GENERAL (Conceptos / Inventario)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS conceptos_presupuesto (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    concepto VARCHAR(120) NOT NULL,
    categoria VARCHAR(60) NOT NULL DEFAULT 'General' COMMENT 'Ceremonia, Recepción, Novia, Novio, Cortejo, etc.',
    costo_total_estimado DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    es_cubierto_por_padrinos TINYINT(1) NOT NULL DEFAULT 0 COMMENT '0 = Pagan Novios, 1 = Cubre Padrino',
    responsable_pago VARCHAR(120) NOT NULL DEFAULT 'Novios' COMMENT 'Ej. Novios, Jaime, Padrinos de velación',
    grupo_kit_vinculado VARCHAR(60) NULL COMMENT 'Si se vincula, toma el costo del kit elegido en este grupo',
    notas VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_presupuesto_categoria (categoria),
    INDEX idx_presupuesto_padrinos (es_cubierto_por_padrinos)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. ABONOS / GASTOS REALES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS abonos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    concepto_id INT UNSIGNED NOT NULL,
    fecha_pago DATE NOT NULL,
    monto DECIMAL(10, 2) NOT NULL,
    pagado_por ENUM('Novios', 'Padrinos') NOT NULL DEFAULT 'Novios',
    metodo_pago VARCHAR(50) NULL COMMENT 'Transferencia, Efectivo, Tarjeta, etc.',
    descripcion VARCHAR(200) NULL COMMENT 'Ej. 1er anticipo vestido, Anticipo velo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_abonos_concepto
        FOREIGN KEY (concepto_id) REFERENCES conceptos_presupuesto(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    INDEX idx_abonos_fecha (fecha_pago)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. CORTEJO NUPCIAL
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cortejo (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('Padrino Tradicional', 'Dama de Honor') NOT NULL,
    rol_o_titulo VARCHAR(100) NOT NULL COMMENT 'Ej. Velación, Arras, Lazo, Dama de Honor',
    personas_asignadas VARCHAR(150) NULL COMMENT 'NULL o vacío si está pendiente',
    cantidad_personas TINYINT UNSIGNED NOT NULL DEFAULT 1,
    estatus ENUM('Asignado', 'Pendiente') NOT NULL DEFAULT 'Pendiente',
    obsequio_detalle VARCHAR(120) NULL COMMENT 'Ej. Café, Vino, Proposal Box',
    kit_propuesta_id INT UNSIGNED NULL COMMENT 'Vincula al kit de Proposal Box correspondiente',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_cortejo_kit
        FOREIGN KEY (kit_propuesta_id) REFERENCES proyectos_kits(id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- VISTAS DE NEGOCIO
-- ============================================================================

CREATE OR REPLACE VIEW vw_kits_cantidad_objetivo AS
SELECT
    k.id AS kit_id,
    k.nombre,
    k.categoria,
    k.grupo_comparativa,
    k.elegido,
    k.modo_cantidad,
    CASE
        WHEN k.modo_cantidad = 'MANUAL' THEN k.cantidad_manual
        ELSE (
            SELECT COUNT(*)
            FROM invitados i
            WHERE (k.filtro_invitado_categoria = 'TODOS' OR i.categoria = k.filtro_invitado_categoria)
              AND (
                  (k.filtro_invitado_estatus = 'ESTIMADOS' AND i.estatus_rsvp <> 'Cancelado')
                  OR (k.filtro_invitado_estatus = 'CONFIRMADOS' AND i.estatus_rsvp = 'Confirmado')
              )
        )
    END AS cantidad_objetivo
FROM proyectos_kits k;

CREATE OR REPLACE VIEW vw_kits_resumen_costos AS
SELECT
    v.kit_id,
    v.nombre,
    v.categoria,
    v.grupo_comparativa,
    v.elegido,
    v.cantidad_objetivo,
    COALESCE(SUM(
        (CEIL((v.cantidad_objetivo * ki.piezas_requeridas_por_kit) / ki.piezas_por_paquete) * ki.precio_paquete)
        + ki.costo_envio
    ), 0.00) AS costo_total_kit,
    CASE
        WHEN v.cantidad_objetivo > 0 THEN
            ROUND(
                COALESCE(SUM(
                    (CEIL((v.cantidad_objetivo * ki.piezas_requeridas_por_kit) / ki.piezas_por_paquete) * ki.precio_paquete)
                    + ki.costo_envio
                ), 0.00) / v.cantidad_objetivo,
                2
            )
        ELSE 0.00
    END AS costo_unitario_real
FROM vw_kits_cantidad_objetivo v
LEFT JOIN kit_insumos ki ON ki.kit_id = v.kit_id
GROUP BY v.kit_id, v.nombre, v.categoria, v.grupo_comparativa, v.elegido, v.cantidad_objetivo;

CREATE OR REPLACE VIEW vw_estado_financiero_conceptos AS
SELECT
    cp.id,
    cp.concepto,
    cp.categoria,
    cp.es_cubierto_por_padrinos,
    cp.responsable_pago,
    cp.grupo_kit_vinculado,
    COALESCE(
        (SELECT kr.costo_total_kit
         FROM vw_kits_resumen_costos kr
         WHERE kr.grupo_comparativa = cp.grupo_kit_vinculado
           AND kr.elegido = 1
         LIMIT 1),
        cp.costo_total_estimado
    ) AS costo_final,
    COALESCE(SUM(a.monto), 0.00) AS total_abonado,
    GREATEST(
        0.00,
        COALESCE(
            (SELECT kr.costo_total_kit
             FROM vw_kits_resumen_costos kr
             WHERE kr.grupo_comparativa = cp.grupo_kit_vinculado
               AND kr.elegido = 1
             LIMIT 1),
            cp.costo_total_estimado
        ) - COALESCE(SUM(a.monto), 0.00)
    ) AS saldo_pendiente,
    CASE
        WHEN COALESCE(SUM(a.monto), 0.00) = 0 THEN 'Pendiente'
        WHEN COALESCE(SUM(a.monto), 0.00) < COALESCE(
            (SELECT kr.costo_total_kit
             FROM vw_kits_resumen_costos kr
             WHERE kr.grupo_comparativa = cp.grupo_kit_vinculado
               AND kr.elegido = 1
             LIMIT 1),
            cp.costo_total_estimado
        ) THEN 'Abonado'
        ELSE 'Liquidado'
    END AS estatus_pago
FROM conceptos_presupuesto cp
LEFT JOIN abonos a ON a.concepto_id = cp.id
GROUP BY
    cp.id, cp.concepto, cp.categoria, cp.es_cubierto_por_padrinos,
    cp.responsable_pago, cp.grupo_kit_vinculado, cp.costo_total_estimado;

SET FOREIGN_KEY_CHECKS = 1;
