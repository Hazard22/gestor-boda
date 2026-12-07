import { getPool, withTransaction } from './_lib/db.js';
import { createHandler, parseBody, sendError, sendJson } from './_lib/http.js';

function getQueryParam(req, key) {
  const url = new URL(req.url, 'http://localhost');
  return url.searchParams.get(key);
}

export default createHandler({
  GET: async (req, res) => {
    const pool = getPool();
    const conceptoId = getQueryParam(req, 'concepto_id');

    const sql = conceptoId
      ? `SELECT a.*, cp.concepto
         FROM abonos a
         INNER JOIN conceptos_presupuesto cp ON cp.id = a.concepto_id
         WHERE a.concepto_id = ?
         ORDER BY a.fecha_pago DESC, a.id DESC`
      : `SELECT a.*, cp.concepto
         FROM abonos a
         INNER JOIN conceptos_presupuesto cp ON cp.id = a.concepto_id
         ORDER BY a.fecha_pago DESC, a.id DESC`;

    const [rows] = await pool.execute(sql, conceptoId ? [conceptoId] : []);
    sendJson(res, 200, { items: rows });
  },

  POST: async (req, res) => {
    const body = await parseBody(req);
    const {
      concepto_id,
      fecha_pago,
      monto,
      pagado_por = 'Novios',
      metodo_pago = 'Transferencia',
      descripcion = null,
    } = body;

    if (!concepto_id || !fecha_pago || !monto || Number(monto) <= 0) {
      sendError(res, 400, 'Concepto, fecha de pago y un monto mayor a 0 son obligatorios.');
      return;
    }

    const insertId = await withTransaction(async (conn) => {
      const [conceptRows] = await conn.execute(
        'SELECT id FROM conceptos_presupuesto WHERE id = ?',
        [concepto_id]
      );
      if (!conceptRows.length) {
        throw new Error('El concepto seleccionado no existe.');
      }

      const [result] = await conn.execute(
        `INSERT INTO abonos (concepto_id, fecha_pago, monto, pagado_por, metodo_pago, descripcion)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [concepto_id, fecha_pago, Number(monto), pagado_por, metodo_pago || null, descripcion || null]
      );
      return result.insertId;
    });

    sendJson(res, 201, { id: insertId });
  },

  DELETE: async (req, res) => {
    const id = getQueryParam(req, 'id');
    if (!id) {
      sendError(res, 400, 'Se requiere el parámetro id.');
      return;
    }

    const affected = await withTransaction(async (conn) => {
      const [result] = await conn.execute('DELETE FROM abonos WHERE id = ?', [id]);
      return result.affectedRows;
    });

    if (affected === 0) {
      sendError(res, 404, 'Abono no encontrado.');
      return;
    }
    sendJson(res, 200, { deleted: true, id: Number(id) });
  },
});
