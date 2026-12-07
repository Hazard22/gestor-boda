import { getPool } from './_lib/db.js';
import { createHandler, parseBody, sendError, sendJson } from './_lib/http.js';

function getQueryParam(req, key) {
  const url = new URL(req.url, 'http://localhost');
  return url.searchParams.get(key);
}

export default createHandler({
  GET: async (req, res) => {
    const pool = getPool();
    const lado = getQueryParam(req, 'lado');
    const categoria = getQueryParam(req, 'categoria');
    const estatus = getQueryParam(req, 'estatus_rsvp');
    const q = getQueryParam(req, 'q');

    const conditions = [];
    const params = [];

    if (lado && lado !== 'TODOS') {
      conditions.push('lado = ?');
      params.push(lado);
    }
    if (categoria && categoria !== 'TODOS') {
      conditions.push('categoria = ?');
      params.push(categoria);
    }
    if (estatus && estatus !== 'TODOS') {
      conditions.push('estatus_rsvp = ?');
      params.push(estatus);
    }
    if (q && q.trim()) {
      conditions.push('(nombre LIKE ? OR mesa_asignada LIKE ? OR notas LIKE ?)');
      const term = `%${q.trim()}%`;
      params.push(term, term, term);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.execute(
      `SELECT id, nombre, lado, categoria, mesa_asignada, estatus_rsvp, notas, created_at, updated_at
       FROM invitados
       ${whereClause}
       ORDER BY lado ASC, id ASC`,
      params
    );

    const [summaryRows] = await pool.execute(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN estatus_rsvp <> 'Cancelado' THEN 1 ELSE 0 END) AS estimados,
        SUM(CASE WHEN estatus_rsvp = 'Confirmado' THEN 1 ELSE 0 END) AS confirmados,
        SUM(CASE WHEN estatus_rsvp = 'Pendiente' THEN 1 ELSE 0 END) AS pendientes,
        SUM(CASE WHEN estatus_rsvp = 'Cancelado' THEN 1 ELSE 0 END) AS cancelados,
        SUM(CASE WHEN lado = 'Diana' AND estatus_rsvp <> 'Cancelado' THEN 1 ELSE 0 END) AS diana,
        SUM(CASE WHEN lado = 'Johan' AND estatus_rsvp <> 'Cancelado' THEN 1 ELSE 0 END) AS johan,
        SUM(CASE WHEN categoria = 'Hombre' AND estatus_rsvp <> 'Cancelado' THEN 1 ELSE 0 END) AS hombres,
        SUM(CASE WHEN categoria = 'Mujer' AND estatus_rsvp <> 'Cancelado' THEN 1 ELSE 0 END) AS mujeres,
        SUM(CASE WHEN categoria = 'Niño' AND estatus_rsvp <> 'Cancelado' THEN 1 ELSE 0 END) AS ninos,
        SUM(CASE WHEN categoria = 'Sin identificar' AND estatus_rsvp <> 'Cancelado' THEN 1 ELSE 0 END) AS sin_identificar
      FROM invitados
    `);

    sendJson(res, 200, {
      items: rows,
      resumen: summaryRows[0],
    });
  },

  POST: async (req, res) => {
    const body = await parseBody(req);
    const { nombre, lado, categoria = 'Sin identificar', mesa_asignada = null, estatus_rsvp = 'Pendiente', notas = null } = body;

    if (!nombre || !lado) {
      sendError(res, 400, 'Nombre y lado (Diana/Johan) son obligatorios.');
      return;
    }

    const pool = getPool();
    const [result] = await pool.execute(
      `INSERT INTO invitados (nombre, lado, categoria, mesa_asignada, estatus_rsvp, notas)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nombre.trim(), lado, categoria, mesa_asignada || null, estatus_rsvp, notas || null]
    );

    const [created] = await pool.execute('SELECT * FROM invitados WHERE id = ?', [result.insertId]);
    sendJson(res, 201, { item: created[0] });
  },

  PUT: async (req, res) => {
    const body = await parseBody(req);
    const { id, nombre, lado, categoria, mesa_asignada, estatus_rsvp, notas } = body;

    if (!id) {
      sendError(res, 400, 'Se requiere el id del invitado.');
      return;
    }

    const pool = getPool();
    await pool.execute(
      `UPDATE invitados
       SET nombre = ?, lado = ?, categoria = ?, mesa_asignada = ?, estatus_rsvp = ?, notas = ?
       WHERE id = ?`,
      [nombre.trim(), lado, categoria, mesa_asignada || null, estatus_rsvp, notas || null, id]
    );

    const [updated] = await pool.execute('SELECT * FROM invitados WHERE id = ?', [id]);
    if (!updated.length) {
      sendError(res, 404, 'Invitado no encontrado.');
      return;
    }
    sendJson(res, 200, { item: updated[0] });
  },

  DELETE: async (req, res) => {
    const id = getQueryParam(req, 'id');
    if (!id) {
      sendError(res, 400, 'Se requiere el parámetro id.');
      return;
    }

    const pool = getPool();
    const [result] = await pool.execute('DELETE FROM invitados WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      sendError(res, 404, 'Invitado no encontrado.');
      return;
    }
    sendJson(res, 200, { deleted: true, id: Number(id) });
  },
});
