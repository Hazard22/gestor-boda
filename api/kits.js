import { getPool, withTransaction } from './_lib/db.js';
import { createHandler, parseBody, sendError, sendJson } from './_lib/http.js';

function getQueryParam(req, key) {
  const url = new URL(req.url, 'http://localhost');
  return url.searchParams.get(key);
}

export default createHandler({
  GET: async (_req, res) => {
    const pool = getPool();

    const [kits] = await pool.execute(`
      SELECT
        k.*,
        v.cantidad_objetivo,
        v.costo_total_kit,
        v.costo_unitario_real
      FROM proyectos_kits k
      INNER JOIN vw_kits_resumen_costos v ON v.kit_id = k.id
      ORDER BY k.categoria ASC, k.grupo_comparativa ASC, k.id ASC
    `);

    const [insumos] = await pool.execute(`
      SELECT * FROM kit_insumos ORDER BY kit_id ASC, id ASC
    `);

    const insumosByKit = new Map();
    for (const ins of insumos) {
      if (!insumosByKit.has(ins.kit_id)) insumosByKit.set(ins.kit_id, []);
      insumosByKit.get(ins.kit_id).push(ins);
    }

    const enriched = kits.map((kit) => {
      const q = Number(kit.cantidad_objetivo || 0);
      const rawInsumos = insumosByKit.get(kit.id) || [];
      const computedInsumos = rawInsumos.map((ins) => {
        const piezasReq = q * Number(ins.piezas_requeridas_por_kit || 0);
        const paquetesNecesarios = Math.ceil(piezasReq / Number(ins.piezas_por_paquete || 1));
        const costoTotal = paquetesNecesarios * Number(ins.precio_paquete || 0) + Number(ins.costo_envio || 0);
        return {
          ...ins,
          unidades_requeridas: Number(piezasReq.toFixed(2)),
          paquetes_necesarios: paquetesNecesarios,
          costo_total_insumo: Number(costoTotal.toFixed(2)),
        };
      });

      return {
        ...kit,
        insumos: computedInsumos,
      };
    });

    sendJson(res, 200, { items: enriched });
  },

  POST: async (req, res) => {
    const body = await parseBody(req);
    const pool = getPool();

    if (body.action === 'add_insumo') {
      const {
        kit_id,
        nombre_insumo,
        precio_paquete = 0,
        piezas_por_paquete = 1,
        piezas_requeridas_por_kit = 1,
        costo_envio = 0,
      } = body;

      if (!kit_id || !nombre_insumo || Number(piezas_por_paquete) <= 0) {
        sendError(res, 400, 'Kit, nombre del insumo y piezas por paquete (> 0) son obligatorios.');
        return;
      }

      const [result] = await pool.execute(
        `INSERT INTO kit_insumos (kit_id, nombre_insumo, precio_paquete, piezas_por_paquete, piezas_requeridas_por_kit, costo_envio)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          kit_id,
          nombre_insumo.trim(),
          Number(precio_paquete || 0),
          Number(piezas_por_paquete),
          Number(piezas_requeridas_por_kit || 1),
          Number(costo_envio || 0),
        ]
      );

      sendJson(res, 201, { id: result.insertId });
      return;
    }

    const {
      nombre,
      categoria = 'Decoración',
      grupo_comparativa = null,
      elegido = 1,
      modo_cantidad = 'MANUAL',
      cantidad_manual = 1,
      filtro_invitado_categoria = null,
      filtro_invitado_estatus = 'ESTIMADOS',
      notas = null,
    } = body;

    if (!nombre) {
      sendError(res, 400, 'El nombre del proyecto/kit es obligatorio.');
      return;
    }

    const insertId = await withTransaction(async (conn) => {
      if (grupo_comparativa && elegido) {
        await conn.execute('UPDATE proyectos_kits SET elegido = 0 WHERE grupo_comparativa = ?', [
          grupo_comparativa,
        ]);
      }

      const [result] = await conn.execute(
        `INSERT INTO proyectos_kits
          (nombre, categoria, grupo_comparativa, elegido, modo_cantidad, cantidad_manual, filtro_invitado_categoria, filtro_invitado_estatus, notas)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          nombre.trim(),
          categoria,
          grupo_comparativa || null,
          elegido ? 1 : 0,
          modo_cantidad,
          Number(cantidad_manual || 1),
          modo_cantidad === 'DINAMICO_INVITADOS' ? filtro_invitado_categoria || 'TODOS' : null,
          filtro_invitado_estatus || 'ESTIMADOS',
          notas || null,
        ]
      );
      return result.insertId;
    });

    sendJson(res, 201, { id: insertId });
  },

  PUT: async (req, res) => {
    const body = await parseBody(req);
    const pool = getPool();

    if (body.action === 'select_kit') {
      const { id } = body;
      if (!id) {
        sendError(res, 400, 'Se requiere el id del kit.');
        return;
      }

      await withTransaction(async (conn) => {
        const [rows] = await conn.execute('SELECT grupo_comparativa FROM proyectos_kits WHERE id = ?', [id]);
        if (!rows.length) throw new Error('Kit no encontrado.');
        const grupo = rows[0].grupo_comparativa;
        if (grupo) {
          await conn.execute('UPDATE proyectos_kits SET elegido = 0 WHERE grupo_comparativa = ?', [grupo]);
        }
        await conn.execute('UPDATE proyectos_kits SET elegido = 1 WHERE id = ?', [id]);
      });

      sendJson(res, 200, { selected: true, id: Number(id) });
      return;
    }

    if (body.action === 'update_insumo') {
      const {
        id,
        nombre_insumo,
        precio_paquete = 0,
        piezas_por_paquete = 1,
        piezas_requeridas_por_kit = 1,
        costo_envio = 0,
      } = body;
      if (!id || !nombre_insumo || Number(piezas_por_paquete) <= 0) {
        sendError(res, 400, 'Datos de insumo inválidos.');
        return;
      }

      await pool.execute(
        `UPDATE kit_insumos
         SET nombre_insumo = ?, precio_paquete = ?, piezas_por_paquete = ?, piezas_requeridas_por_kit = ?, costo_envio = ?
         WHERE id = ?`,
        [
          nombre_insumo.trim(),
          Number(precio_paquete || 0),
          Number(piezas_por_paquete),
          Number(piezas_requeridas_por_kit || 1),
          Number(costo_envio || 0),
          id,
        ]
      );
      sendJson(res, 200, { updated: true, id: Number(id) });
      return;
    }

    const {
      id,
      nombre,
      categoria,
      grupo_comparativa = null,
      modo_cantidad = 'MANUAL',
      cantidad_manual = 1,
      filtro_invitado_categoria = null,
      filtro_invitado_estatus = 'ESTIMADOS',
      notas = null,
    } = body;

    if (!id || !nombre) {
      sendError(res, 400, 'Se requiere id y nombre del kit.');
      return;
    }

    await pool.execute(
      `UPDATE proyectos_kits
       SET nombre = ?, categoria = ?, grupo_comparativa = ?, modo_cantidad = ?, cantidad_manual = ?,
           filtro_invitado_categoria = ?, filtro_invitado_estatus = ?, notas = ?
       WHERE id = ?`,
      [
        nombre.trim(),
        categoria,
        grupo_comparativa || null,
        modo_cantidad,
        Number(cantidad_manual || 1),
        modo_cantidad === 'DINAMICO_INVITADOS' ? filtro_invitado_categoria || 'TODOS' : null,
        filtro_invitado_estatus || 'ESTIMADOS',
        notas || null,
        id,
      ]
    );

    sendJson(res, 200, { updated: true, id: Number(id) });
  },

  DELETE: async (req, res) => {
    const id = getQueryParam(req, 'id');
    const type = getQueryParam(req, 'type');
    if (!id) {
      sendError(res, 400, 'Se requiere el parámetro id.');
      return;
    }

    const pool = getPool();
    const table = type === 'insumo' ? 'kit_insumos' : 'proyectos_kits';
    const [result] = await pool.execute(`DELETE FROM ${table} WHERE id = ?`, [id]);
    if (result.affectedRows === 0) {
      sendError(res, 404, 'Registro no encontrado.');
      return;
    }
    sendJson(res, 200, { deleted: true, id: Number(id) });
  },
});
