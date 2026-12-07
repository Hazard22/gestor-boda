import { getPool } from './_lib/db.js';
import { createHandler, parseBody, sendError, sendJson } from './_lib/http.js';

function getQueryParam(req, key) {
  const url = new URL(req.url, 'http://localhost');
  return url.searchParams.get(key);
}

export default createHandler({
  GET: async (_req, res) => {
    const pool = getPool();
    const [rows] = await pool.execute(`
      SELECT
        c.*,
        k.nombre AS kit_nombre,
        k.costo_total_kit AS kit_costo_total,
        k.costo_unitario_real AS kit_costo_unitario
      FROM cortejo c
      LEFT JOIN vw_kits_resumen_costos k ON k.kit_id = c.kit_propuesta_id
      ORDER BY c.tipo ASC, c.id ASC
    `);

    const [kits] = await pool.execute(`
      SELECT kit_id, nombre, costo_total_kit, costo_unitario_real
      FROM vw_kits_resumen_costos
      ORDER BY nombre ASC
    `);

    sendJson(res, 200, { items: rows, kits });
  },

  POST: async (req, res) => {
    const body = await parseBody(req);
    const {
      tipo = 'Padrino Tradicional',
      rol_o_titulo,
      personas_asignadas = null,
      cantidad_personas = 1,
      obsequio_detalle = null,
      kit_propuesta_id = null,
    } = body;

    if (!rol_o_titulo) {
      sendError(res, 400, 'El rol o título es obligatorio.');
      return;
    }

    const cleanPersonas = personas_asignadas?.trim() || null;
    const estatus = cleanPersonas ? 'Asignado' : 'Pendiente';

    const pool = getPool();
    const [result] = await pool.execute(
      `INSERT INTO cortejo (tipo, rol_o_titulo, personas_asignadas, cantidad_personas, estatus, obsequio_detalle, kit_propuesta_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        tipo,
        rol_o_titulo.trim(),
        cleanPersonas,
        Number(cantidad_personas || 1),
        estatus,
        obsequio_detalle || null,
        kit_propuesta_id || null,
      ]
    );

    sendJson(res, 201, { id: result.insertId });
  },

  PUT: async (req, res) => {
    const body = await parseBody(req);
    const {
      id,
      tipo,
      rol_o_titulo,
      personas_asignadas = null,
      cantidad_personas = 1,
      estatus,
      obsequio_detalle = null,
      kit_propuesta_id = null,
    } = body;

    if (!id || !rol_o_titulo) {
      sendError(res, 400, 'Se requiere id y rol o título.');
      return;
    }

    const cleanPersonas = personas_asignadas?.trim() || null;
    const resolvedEstatus = estatus || (cleanPersonas ? 'Asignado' : 'Pendiente');

    const pool = getPool();
    const [result] = await pool.execute(
      `UPDATE cortejo
       SET tipo = ?, rol_o_titulo = ?, personas_asignadas = ?, cantidad_personas = ?,
           estatus = ?, obsequio_detalle = ?, kit_propuesta_id = ?
       WHERE id = ?`,
      [
        tipo,
        rol_o_titulo.trim(),
        cleanPersonas,
        Number(cantidad_personas || 1),
        resolvedEstatus,
        obsequio_detalle || null,
        kit_propuesta_id || null,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      sendError(res, 404, 'Registro de cortejo no encontrado.');
      return;
    }
    sendJson(res, 200, { updated: true, id: Number(id) });
  },

  DELETE: async (req, res) => {
    const id = getQueryParam(req, 'id');
    if (!id) {
      sendError(res, 400, 'Se requiere el parámetro id.');
      return;
    }

    const pool = getPool();
    const [result] = await pool.execute('DELETE FROM cortejo WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      sendError(res, 404, 'Registro de cortejo no encontrado.');
      return;
    }
    sendJson(res, 200, { deleted: true, id: Number(id) });
  },
});
