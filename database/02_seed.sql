-- ============================================================================
-- SEED INICIAL DESDE BODA.xlsx (163 Invitados, Inventario, Kits, Cortejo, Gastos)
-- ============================================================================
SET NAMES utf8mb4;

-- Limpieza segura para re-ejecución
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE abonos;
TRUNCATE TABLE cortejo;
TRUNCATE TABLE kit_insumos;
TRUNCATE TABLE proyectos_kits;
TRUNCATE TABLE conceptos_presupuesto;
TRUNCATE TABLE invitados;
SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- 1. INVITADOS (Diana: 85, Johan: 78 = 163 total)
-- ----------------------------------------------------------------------------
INSERT INTO invitados (nombre, lado, categoria, estatus_rsvp) VALUES
-- Lado Diana (85)
('papa', 'Diana', 'Hombre', 'Pendiente'),
('Montse', 'Diana', 'Mujer', 'Pendiente'),
('Karina', 'Diana', 'Mujer', 'Pendiente'),
('Mariana', 'Diana', 'Mujer', 'Pendiente'),
('Axel', 'Diana', 'Hombre', 'Pendiente'),
('Tia cata', 'Diana', 'Mujer', 'Pendiente'),
('Tia Irma', 'Diana', 'Mujer', 'Pendiente'),
('Charly', 'Diana', 'Hombre', 'Pendiente'),
('Tio meliton', 'Diana', 'Hombre', 'Pendiente'),
('mama', 'Diana', 'Mujer', 'Pendiente'),
('Erika', 'Diana', 'Mujer', 'Pendiente'),
('Abue Macri', 'Diana', 'Mujer', 'Pendiente'),
('Tia Ana', 'Diana', 'Mujer', 'Pendiente'),
('Tio Adrian', 'Diana', 'Hombre', 'Pendiente'),
('Betsy', 'Diana', 'Mujer', 'Pendiente'),
('Yari', 'Diana', 'Niño', 'Pendiente'),
('Naty', 'Diana', 'Mujer', 'Pendiente'),
('Lupita', 'Diana', 'Mujer', 'Pendiente'),
('Rafa', 'Diana', 'Hombre', 'Pendiente'),
('Vicky', 'Diana', 'Mujer', 'Pendiente'),
('Julian', 'Diana', 'Niño', 'Pendiente'),
('Tia Macri', 'Diana', 'Mujer', 'Pendiente'),
('Tio Luis', 'Diana', 'Hombre', 'Pendiente'),
('Luisito', 'Diana', 'Hombre', 'Pendiente'),
('Vane', 'Diana', 'Mujer', 'Pendiente'),
('Madrina', 'Diana', 'Mujer', 'Pendiente'),
('Padrino', 'Diana', 'Hombre', 'Pendiente'),
('Juan Pablo', 'Diana', 'Hombre', 'Pendiente'),
('Vivi', 'Diana', 'Mujer', 'Pendiente'),
('Edgar', 'Diana', 'Hombre', 'Pendiente'),
('Ari', 'Diana', 'Mujer', 'Pendiente'),
('Jared', 'Diana', 'Niño', 'Pendiente'),
('Diego', 'Diana', 'Hombre', 'Pendiente'),
('Andy', 'Diana', 'Mujer', 'Pendiente'),
('Dieguito', 'Diana', 'Niño', 'Pendiente'),
('Leonel', 'Diana', 'Niño', 'Pendiente'),
('Tia Chela', 'Diana', 'Mujer', 'Pendiente'),
('Tio Gil', 'Diana', 'Hombre', 'Pendiente'),
('Ale', 'Diana', 'Mujer', 'Pendiente'),
('Alberto', 'Diana', 'Hombre', 'Pendiente'),
('Maya', 'Diana', 'Mujer', 'Pendiente'),
('Primo Gil', 'Diana', 'Hombre', 'Pendiente'),
('Jorge', 'Diana', 'Hombre', 'Pendiente'),
('Nayeli', 'Diana', 'Mujer', 'Pendiente'),
('Georgie', 'Diana', 'Niño', 'Pendiente'),
('Cami', 'Diana', 'Niño', 'Pendiente'),
('Sofi', 'Diana', 'Niño', 'Pendiente'),
('Tio Chuy', 'Diana', 'Hombre', 'Pendiente'),
('Carmen', 'Diana', 'Mujer', 'Pendiente'),
('Angel', 'Diana', 'Hombre', 'Pendiente'),
('Tia Cris', 'Diana', 'Mujer', 'Pendiente'),
('Tio Omar', 'Diana', 'Hombre', 'Pendiente'),
('Omarcito', 'Diana', 'Hombre', 'Pendiente'),
('Ale', 'Diana', 'Mujer', 'Pendiente'),
('hija 2', 'Diana', 'Mujer', 'Pendiente'),
('Anita', 'Diana', 'Mujer', 'Pendiente'),
('Pita', 'Diana', 'Mujer', 'Pendiente'),
('Diana', 'Diana', 'Mujer', 'Pendiente'),
('Mama de Diana', 'Diana', 'Mujer', 'Pendiente'),
('Papa de Diana', 'Diana', 'Hombre', 'Pendiente'),
('Jaime', 'Diana', 'Hombre', 'Pendiente'),
('Andrea', 'Diana', 'Mujer', 'Pendiente'),
('Azu', 'Diana', 'Mujer', 'Pendiente'),
('el susodicho', 'Diana', 'Hombre', 'Pendiente'),
('Lia', 'Diana', 'Niño', 'Pendiente'),
('Tadeo', 'Diana', 'Hombre', 'Pendiente'),
('Mama de Azu', 'Diana', 'Mujer', 'Pendiente'),
('Paty', 'Diana', 'Mujer', 'Pendiente'),
('Lulu', 'Diana', 'Mujer', 'Pendiente'),
('Moni', 'Diana', 'Mujer', 'Pendiente'),
('Hugo', 'Diana', 'Hombre', 'Pendiente'),
('esposa de hugo', 'Diana', 'Mujer', 'Pendiente'),
('hija de hugo', 'Diana', 'Mujer', 'Pendiente'),
('hijo de hugo', 'Diana', 'Niño', 'Pendiente'),
('Juan', 'Diana', 'Hombre', 'Pendiente'),
('esposa de juan', 'Diana', 'Mujer', 'Pendiente'),
('hijo de juan', 'Diana', 'Hombre', 'Pendiente'),
('hija de juan', 'Diana', 'Mujer', 'Pendiente'),
('Chris Rojas', 'Diana', 'Hombre', 'Pendiente'),
('Don chino', 'Diana', 'Hombre', 'Pendiente'),
('Esposa de Don chino', 'Diana', 'Mujer', 'Pendiente'),
('Sandy', 'Diana', 'Mujer', 'Pendiente'),
('Don Vladi', 'Diana', 'Hombre', 'Pendiente'),
('Gretel', 'Diana', 'Mujer', 'Pendiente'),
('Señora Paty', 'Diana', 'Mujer', 'Pendiente'),

-- Lado Johan (78)
('Papa', 'Johan', 'Hombre', 'Pendiente'),
('Mama', 'Johan', 'Mujer', 'Pendiente'),
('Gordis', 'Johan', 'Mujer', 'Pendiente'),
('Abue Juan', 'Johan', 'Hombre', 'Pendiente'),
('Abue Gloria', 'Johan', 'Mujer', 'Pendiente'),
('Abue Laura', 'Johan', 'Mujer', 'Pendiente'),
('Tia Yiya', 'Johan', 'Mujer', 'Pendiente'),
('Dante', 'Johan', 'Hombre', 'Pendiente'),
('Tia Ceci', 'Johan', 'Mujer', 'Pendiente'),
('Macuil', 'Johan', 'Hombre', 'Pendiente'),
('Ailani', 'Johan', 'Niño', 'Pendiente'),
('Otra niña', 'Johan', 'Niño', 'Pendiente'),
('Angel', 'Johan', 'Hombre', 'Pendiente'),
('Abue Rosa', 'Johan', 'Mujer', 'Pendiente'),
('Tia Berna', 'Johan', 'Hombre', 'Pendiente'),
('Tia Gaby', 'Johan', 'Mujer', 'Pendiente'),
('Natalia', 'Johan', 'Mujer', 'Pendiente'),
('Natan', 'Johan', 'Hombre', 'Pendiente'),
('Hermano de Natalios', 'Johan', 'Niño', 'Pendiente'),
('Tio Carlos', 'Johan', 'Hombre', 'Pendiente'),
('Carla', 'Johan', 'Mujer', 'Pendiente'),
('Sofia', 'Johan', 'Mujer', 'Pendiente'),
('Tia lourdes', 'Johan', 'Mujer', 'Pendiente'),
('Tio Agustin', 'Johan', 'Hombre', 'Pendiente'),
('Tio Agustin hijo', 'Johan', 'Hombre', 'Pendiente'),
('Agustin hijo del hijo', 'Johan', 'Hombre', 'Pendiente'),
('Otro hijo de agustin', 'Johan', 'Hombre', 'Pendiente'),
('Esposa tio agustin hijo', 'Johan', 'Mujer', 'Pendiente'),
('Tia lulu', 'Johan', 'Mujer', 'Pendiente'),
('Rafa', 'Johan', 'Hombre', 'Pendiente'),
('Esposa de Rafa', 'Johan', 'Mujer', 'Pendiente'),
('Tia tita', 'Johan', 'Mujer', 'Pendiente'),
('Fabian', 'Johan', 'Hombre', 'Pendiente'),
('Juguete de fabian', 'Johan', 'Mujer', 'Pendiente'),
('Ivonne', 'Johan', 'Mujer', 'Pendiente'),
('Hijo de Ivonne', 'Johan', 'Niño', 'Pendiente'),
('Chino', 'Johan', 'Hombre', 'Pendiente'),
('Novia chino', 'Johan', 'Mujer', 'Pendiente'),
('Sebas', 'Johan', 'Hombre', 'Pendiente'),
('Pinky (Contratacion)', 'Johan', 'Mujer', 'Pendiente'),
('Rene', 'Johan', 'Hombre', 'Pendiente'),
('Edgar', 'Johan', 'Hombre', 'Pendiente'),
('Novia de Edgar', 'Johan', 'Mujer', 'Pendiente'),
('Otaker', 'Johan', 'Hombre', 'Pendiente'),
('Ale', 'Johan', 'Mujer', 'Pendiente'),
('Novio de Ale', 'Johan', 'Hombre', 'Pendiente'),
('Marco', 'Johan', 'Hombre', 'Pendiente'),
('Cromo', 'Johan', 'Hombre', 'Pendiente'),
('Novia de Cromo', 'Johan', 'Mujer', 'Pendiente'),
('Salcedo', 'Johan', 'Hombre', 'Pendiente'),
('Kimberly', 'Johan', 'Mujer', 'Pendiente'),
('Pelillos', 'Johan', 'Hombre', 'Pendiente'),
('Eddy', 'Johan', 'Hombre', 'Pendiente'),
('Fernanda', 'Johan', 'Mujer', 'Pendiente'),
('Georgie', 'Johan', 'Hombre', 'Pendiente'),
('Karina', 'Johan', 'Mujer', 'Pendiente'),
('Serñora Mary', 'Johan', 'Mujer', 'Pendiente'),
('Esposo Señora Mary', 'Johan', 'Mujer', 'Pendiente'),
('Gemelo 1', 'Johan', 'Hombre', 'Pendiente'),
('Gemelo 2', 'Johan', 'Hombre', 'Pendiente'),
('Hermana gemelos', 'Johan', 'Mujer', 'Pendiente'),
('Fernanda Amiga de Gordis', 'Johan', 'Mujer', 'Pendiente'),
('lugar mamá', 'Johan', 'Sin identificar', 'Pendiente'),
('lugar mamá', 'Johan', 'Sin identificar', 'Pendiente'),
('lugar mamá', 'Johan', 'Sin identificar', 'Pendiente'),
('lugar mamá', 'Johan', 'Sin identificar', 'Pendiente'),
('lugar mamá', 'Johan', 'Sin identificar', 'Pendiente'),
('lugar papá', 'Johan', 'Sin identificar', 'Pendiente'),
('lugar papá', 'Johan', 'Sin identificar', 'Pendiente'),
('lugar papá', 'Johan', 'Sin identificar', 'Pendiente'),
('lugar papá', 'Johan', 'Sin identificar', 'Pendiente'),
('lugar papá', 'Johan', 'Sin identificar', 'Pendiente'),
('tio jorge (papá)', 'Johan', 'Hombre', 'Pendiente'),
('Uciel', 'Johan', 'Hombre', 'Pendiente'),
('Ryan', 'Johan', 'Hombre', 'Pendiente'),
('Max', 'Johan', 'Hombre', 'Pendiente'),
('Solis', 'Johan', 'Hombre', 'Pendiente'),
('Novia Solis', 'Johan', 'Mujer', 'Pendiente');

-- ----------------------------------------------------------------------------
-- 2. PROYECTOS Y KITS
-- ----------------------------------------------------------------------------
INSERT INTO proyectos_kits (id, nombre, categoria, grupo_comparativa, elegido, modo_cantidad, cantidad_manual, filtro_invitado_categoria, filtro_invitado_estatus, notas) VALUES
(1, 'Centro de mesa - Opción 1 (Luna LED)', 'Decoración', 'CENTROS_DE_MESA', 1, 'MANUAL', 20, NULL, 'ESTIMADOS', 'Forma de luna con tira LED y arreglo floral'),
(2, 'Centro de mesa - Opción 2 (Lámpara Luna)', 'Decoración', 'CENTROS_DE_MESA', 0, 'MANUAL', 20, NULL, 'ESTIMADOS', 'Lámpara LED luna individual con arreglo floral'),
(3, 'Centro de mesa - Opción 3 (Árbol Minimal)', 'Decoración', 'CENTROS_DE_MESA', 0, 'MANUAL', 20, NULL, 'ESTIMADOS', 'Lámpara árbol con baterías'),
(4, 'Centro de mesa - Opción 4 (Árbol + Flores)', 'Decoración', 'CENTROS_DE_MESA', 0, 'MANUAL', 20, NULL, 'ESTIMADOS', 'Lámpara árbol con base espejo y flores'),
(5, 'Tote Bags (Mujeres)', 'Recuerdos', NULL, 1, 'DINAMICO_INVITADOS', 1, 'Mujer', 'ESTIMADOS', 'Recuerdo para mujeres invitadas'),
(6, 'Barajas (Hombres)', 'Recuerdos', NULL, 1, 'DINAMICO_INVITADOS', 1, 'Hombre', 'ESTIMADOS', 'Recuerdo para hombres invitados'),
(7, 'Rompecabezas (Niños)', 'Recuerdos', NULL, 1, 'DINAMICO_INVITADOS', 1, 'Niño', 'ESTIMADOS', 'Recuerdo para niños invitados'),
(8, 'Proposal Box Padrinos', 'Cortejo', 'PROPOSAL_PADRINOS', 1, 'MANUAL', 1, NULL, 'ESTIMADOS', 'Cajas de propuesta para padrinos tradicionales'),
(9, 'Proposal Box Damas de Honor', 'Cortejo', 'PROPOSAL_DAMAS', 1, 'MANUAL', 6, NULL, 'ESTIMADOS', 'Cajas de propuesta para 6 damas de honor');

-- ----------------------------------------------------------------------------
-- 3. INSUMOS POR KIT
-- ----------------------------------------------------------------------------
INSERT INTO kit_insumos (kit_id, nombre_insumo, precio_paquete, piezas_por_paquete, piezas_requeridas_por_kit, costo_envio) VALUES
-- Kit 1: Opción 1 (20 centros)
(1, 'Forma de Luna', 137.00, 10, 1.00, 0.00),
(1, 'Tira de luz LED', 86.00, 20, 2.00, 0.00),
(1, 'Base', 177.00, 1, 0.20, 0.00),
(1, 'Flores de Lirio', 98.59, 12, 2.40, 0.00),
(1, 'Flores de Dalia', 107.00, 20, 2.00, 0.00),
(1, 'Peonias', 106.00, 20, 2.00, 0.00),
(1, 'Hortensias', 119.00, 12, 2.40, 0.00),
(1, 'Rosas', 84.00, 10, 4.00, 0.00),
(1, 'Girasoles', 38.00, 12, 4.80, 0.00),
(1, 'Follaje', 165.00, 60, 3.00, 0.00),
(1, 'Flor de nube', 257.00, 100, 5.00, 0.00),
(1, 'Vaso de cristal', 399.90, 12, 1.20, 0.00),
(1, 'Base espejo', 191.00, 6, 1.20, 0.00),

-- Kit 2: Opción 2 (20 centros)
(2, 'Lámpara LED luna', 98.00, 1, 1.00, 0.00),
(2, 'Base', 177.00, 1, 0.20, 0.00),
(2, 'Flores de Lirio', 98.59, 12, 2.40, 0.00),
(2, 'Flores de Dalia', 107.00, 20, 2.00, 0.00),
(2, 'Peonias', 106.00, 20, 2.00, 0.00),
(2, 'Hortensias', 119.00, 12, 2.40, 0.00),
(2, 'Rosas', 84.00, 10, 4.00, 0.00),
(2, 'Girasoles', 38.00, 12, 4.80, 0.00),
(2, 'Follaje', 165.00, 60, 3.00, 0.00),
(2, 'Flor de nube', 257.00, 100, 5.00, 0.00),
(2, 'Vaso de cristal', 399.90, 12, 1.20, 0.00),
(2, 'Base espejo', 191.00, 6, 1.20, 0.00),

-- Kit 3: Opción 3 (20 centros)
(3, 'Lámpara árbol', 165.00, 1, 1.00, 0.00),
(3, 'Baterías', 25.00, 4, 3.00, 0.00),

-- Kit 4: Opción 4 (20 centros)
(4, 'Lámpara árbol', 165.00, 1, 1.00, 0.00),
(4, 'Baterías', 25.00, 2, 3.00, 0.00),
(4, 'Base espejo', 191.00, 6, 1.20, 0.00),
(4, 'Girasoles', 38.00, 12, 4.80, 0.00),
(4, 'Hortensias', 119.00, 12, 2.40, 0.00),
(4, 'Nube', 257.00, 100, 5.00, 0.00),
(4, 'Follaje', 165.00, 60, 3.00, 0.00),

-- Kit 5: Tote Bags (Mujeres)
(5, 'Bolsas', 491.00, 25, 1.00, 0.00),
(5, 'DTF', 180.00, 18, 1.00, 0.00),
(5, 'Vinil termoadhesivo', 0.00, 1, 1.00, 0.00),

-- Kit 6: Barajas (Hombres)
(6, 'Barajas', 159.00, 10, 1.00, 0.00),
(6, 'Sticker conmemorativo', 0.00, 1, 1.00, 0.00),

-- Kit 7: Rompecabezas (Niños)
(7, 'Rompecabezas siamés', 50.00, 1, 0.50, 0.00),
(7, 'Rompecabezas naranja', 50.00, 1, 0.50, 0.00),

-- Kit 8: Proposal Box Padrinos (lote general)
(8, 'Café premium', 120.00, 1, 3.00, 0.00),
(8, 'Caja', 30.00, 1, 10.00, 0.00),
(8, 'Taza talavera', 180.00, 1, 11.00, 350.00),
(8, 'Vino', 59.00, 1, 5.00, 0.00),
(8, 'Chocolate', 172.00, 1, 1.00, 129.00),

-- Kit 9: Proposal Box Damas de Honor (6 cajas)
(9, 'Caja', 30.00, 1, 1.00, 0.00),
(9, 'Joyero', 57.00, 1, 1.00, 0.00),
(9, 'Espejo de bolsillo', 45.00, 1, 1.00, 0.00),
(9, 'Liga para el cabello', 67.00, 6, 1.00, 0.00),
(9, 'Vaso personalizado', 289.00, 6, 1.00, 0.00),
(9, 'Dije', 469.80, 6, 1.00, 0.00);

-- ----------------------------------------------------------------------------
-- 4. PRESUPUESTO GENERAL (Conceptos del Inventario)
-- ----------------------------------------------------------------------------
INSERT INTO conceptos_presupuesto (id, concepto, categoria, costo_total_estimado, es_cubierto_por_padrinos, responsable_pago, grupo_kit_vinculado) VALUES
(1, 'Ceremonia civil', 'Ceremonia', 0.00, 0, 'Novios', NULL),
(2, 'Trámites de la iglesia', 'Ceremonia', 0.00, 0, 'Novios', NULL),
(3, 'Misa', 'Ceremonia', 3500.00, 1, 'Padrinos de velación', NULL),
(4, 'Salón', 'Recepción', 12500.00, 1, 'Sebas', NULL),
(5, 'Decoración', 'Recepción', 0.00, 0, 'Novios', NULL),
(6, 'Banquete y mobiliario', 'Recepción', 90950.00, 0, 'Novios', NULL),
(7, 'Inflable', 'Recepción', 600.00, 0, 'Novios', NULL),
(8, 'Invitación digital', 'Papelería', 500.00, 0, 'Novios', NULL),
(9, 'Invitaciones impresas', 'Papelería', 0.00, 0, 'Novios', NULL),
(10, 'Papelería', 'Papelería', 0.00, 0, 'Novios', NULL),
(11, 'Pastel', 'Recepción', 0.00, 1, 'Jaime', NULL),
(12, 'Bases para pastel', 'Recepción', 2040.00, 1, 'Jaime', NULL),
(13, 'Cuchillo y espátula', 'Recepción', 1700.00, 1, 'Jaime', NULL),
(14, 'Foto y video', 'Proveedores', 20000.00, 1, 'Padrinos', NULL),
(15, 'Sonido', 'Proveedores', 20000.00, 1, 'Padrinos', NULL),
(16, 'Alcohol', 'Recepción', 10200.00, 1, 'Padrinos', NULL),
(17, 'Recuerdos', 'Recuerdos', 0.00, 1, 'Padrinos', NULL),
(18, 'Centros de mesa', 'Decoración', 6000.00, 1, 'Padrinos', 'CENTROS_DE_MESA'),
(19, 'Mesa de dulces', 'Recepción', 0.00, 1, 'Padrinos', NULL),
(20, 'Encendedores', 'Recuerdos', 700.00, 0, 'Novios', NULL),
(21, 'Proposal box padrinos', 'Cortejo', 3500.00, 0, 'Novios', 'PROPOSAL_PADRINOS'),
(22, 'Proposal box damas de honor', 'Cortejo', 2000.00, 0, 'Novios', 'PROPOSAL_DAMAS'),
(23, 'Vestido civil', 'Novia', 0.00, 0, 'Novios', NULL),
(24, 'Vestido de novia', 'Novia', 32600.00, 0, 'Novios', NULL),
(25, 'Velo', 'Novia', 3800.00, 0, 'Novios', NULL),
(26, 'Zapatos', 'Novia', 700.00, 0, 'Novios', NULL),
(27, 'Peinado y maquillaje', 'Novia', 0.00, 0, 'Novios', NULL),
(28, 'Joyería', 'Novia', 1500.00, 0, 'Novios', NULL),
(29, 'Traje del novio', 'Novio', 0.00, 0, 'Novios', NULL),
(30, 'Zapatos novio', 'Novio', 0.00, 0, 'Novios', NULL),
(31, 'Accesorios novio', 'Novio', 0.00, 0, 'Novios', NULL),
(32, 'Arras', 'Ceremonia', 0.00, 1, 'Gordis', NULL),
(33, 'Sortijas', 'Ceremonia', 0.00, 0, 'Pendiente', NULL),
(34, 'Lazo', 'Ceremonia', 0.00, 1, 'Don Juan y Sra Gloria', NULL),
(35, 'Biblia y rosario', 'Ceremonia', 0.00, 1, 'Tía Mary', NULL),
(36, 'Ramo natural y para aventar', 'Ceremonia', 0.00, 1, 'Tita', NULL),
(37, 'Ramo artificial', 'Ceremonia', 0.00, 1, 'Karina', NULL),
(38, 'Medallas', 'Ceremonia', 0.00, 0, 'Novios', NULL),
(39, 'Cojines', 'Ceremonia', 0.00, 0, 'Pendiente', NULL),
(40, 'Copas', 'Ceremonia', 0.00, 0, 'Pendiente', NULL);

-- ----------------------------------------------------------------------------
-- 5. ABONOS / GASTOS REALES
-- ----------------------------------------------------------------------------
INSERT INTO abonos (concepto_id, fecha_pago, monto, pagado_por, metodo_pago, descripcion) VALUES
(24, '2026-10-19', 3000.00, 'Novios', 'Transferencia', 'Anticipo vestido'),
(24, '2026-11-21', 13300.00, 'Novios', 'Transferencia', '2do anticipo vestido'),
(25, '2026-11-23', 2000.00, 'Novios', 'Transferencia', 'Anticipo velo');

-- ----------------------------------------------------------------------------
-- 6. CORTEJO NUPCIAL
-- ----------------------------------------------------------------------------
INSERT INTO cortejo (tipo, rol_o_titulo, personas_asignadas, cantidad_personas, estatus, obsequio_detalle, kit_propuesta_id) VALUES
('Padrino Tradicional', 'Velación', 'Tía Chela y Tío Gil', 2, 'Asignado', 'Café', 8),
('Padrino Tradicional', 'Arras', 'Gordis', 1, 'Asignado', NULL, 8),
('Padrino Tradicional', 'Argollas', NULL, 2, 'Pendiente', NULL, 8),
('Padrino Tradicional', 'Lazo', 'Don Juan y Sra Gloria', 2, 'Asignado', 'Café', 8),
('Padrino Tradicional', 'Biblia y rosario', 'Tía Mary', 1, 'Asignado', 'Vino', 8),
('Padrino Tradicional', 'Ramo natural y para aventar', 'Tita', 1, 'Asignado', 'Café', 8),
('Padrino Tradicional', 'Ramo artificial', 'Karina', 1, 'Asignado', 'Vino', 8),
('Padrino Tradicional', 'Medallas', 'Tía Macri y Tío Luis', 2, 'Asignado', 'Vino', 8),
('Padrino Tradicional', 'Cojines', NULL, 1, 'Pendiente', NULL, 8),
('Padrino Tradicional', 'Copas', NULL, 1, 'Pendiente', NULL, 8),

('Dama de Honor', 'Dama de Honor', 'Ana', 1, 'Asignado', 'Proposal Box (A)', 9),
('Dama de Honor', 'Dama de Honor', 'Diana', 1, 'Asignado', 'Proposal Box (D)', 9),
('Dama de Honor', 'Dama de Honor', 'Betsy', 1, 'Asignado', 'Proposal Box (B)', 9),
('Dama de Honor', 'Dama de Honor', 'Vane', 1, 'Asignado', 'Proposal Box (V)', 9),
('Dama de Honor', 'Dama de Honor', 'Marianita', 1, 'Asignado', 'Proposal Box (M)', 9),
('Dama de Honor', 'Dama de Honor', 'Noemi', 1, 'Asignado', 'Proposal Box (N)', 9);
