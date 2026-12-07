import { getPool } from './_lib/db.js';
import { createHandler, parseBody, sendError, sendJson } from './_lib/http.js';

function getQueryParam(req, key) {
  const url = new URL(req.url, 'http://localhost');
  return url.searchParams.get(key);
}

export default createHandler({
  GET: async (_req, res) => {
    const pool = getPool();

    const [conceptos] = await pool.execute(`
      SELECT
        v.id,
        v.concepto,
        v.categoria,
        v.es_cubierto_por_padrinos,
        v.responsable_pago,
        v.grupo_kit_vinculado,
        v.costo_final,
        v.total_abonado,
        v.saldo_pendiente,
        v.estatus_pago,
        cp.costo_total_estimado,
        cp.notas
      FROM vw_estado_financiero_conceptos v
      INNER JOIN conceptos_presupuesto cp ON cp.id = v.id
      ORDER BY v.id ASC
    `);

    const [abonos] = await pool.execute(`
      SELECT a.*, cp.concepto
      FROM abonos a
      INNER JOIN conceptos_presupuesto cp ON cp.id = a.concepto_id
      ORDER BY a.fecha_pago DESC, a.id DESC
    `);

    const [kitsResumen] = await pool.execute(`
      SELECT DISTINCT grupo_comparativa
      FROM proyectos_kits
      WHERE grupo_comparativa IS NOT NULL
      ORDER BY grupo_comparativa ASC
    `);

    const resumen = conceptos.reduce(
      (acc, c) => {
        const costo = Number(c.costo_final || 0);
        const abonado = Number(c.total_abonado || 0);
        const pendiente = Number(c.saldo_pendiente || 0);

        acc.costoTotalEvento += costo;
        acc.totalAbonado += abonado;
        acc.saldoPendienteGlobal += pendiente;

        if (c.es_cubierto_por_padrinos) {
          acc.cubiertoPorPadrinos += costo;
        } else {
          acc.cubiertoPorNovios += costo;
          acc.saldoPendienteNovios += pendiente;
        }
        return acc;
      },
      {
        costoTotalEvento: 0,
        cubiertoPorPadrinos: 0,
        cubiertoPorNovios: 0,
        totalAbonado: 0,
        saldoPendienteGlobal: 0,
        saldoPendienteNovios: 0,
      }
    );

    sendJson(res, 200, {
      conceptos,
      abonos,
      gruposKit: kitsResumen.map((k) => k.grupo_comparativa),
      resumen,
    });
  },

  POST: async (req, res) => {
    const body = await parseBody(req);
    const {
      concepto,
      categoria = 'General',
      costo_total_estimado = 0,
      es_cubierto_por_padrinos = 0,
      responsable_pago = 'Novios',
      grupo_kit_vinculado = null,
      notas = null,
    } = body;

    if (!concepto) {
      sendError(res, 400, 'El nombre del concepto es obligatorio.');
      return;
    }

    const pool = getPool();
    const [result] = await pool.execute(
      `INSERT INTO conceptos_presupuesto
        (concepto, categoria, costo_total_estimado, es_cubierto_por_padrinos, responsable_pago, grupo_kit_vinculado, notas)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        concepto.trim(),
        categoria,
        Number(costo_total_estimado || 0),
        es_cubierto_por_padrinos ? 1 : 0,
        responsable_pago || 'Novios',
        grupo_kit_vinculado || null,
        notas || null,
      ]
    );

    sendJson(res, 201, { id: result.insertId });
  },

  PUT: async (req, res) => {
    const body = await parseBody(req);
    const {
      id,
      concepto,
      categoria = 'General',
      costo_total_estimado = 0,
      es_cubierto_por_padrinos = 0,
      responsable_pago = 'Novios',
      grupo_kit_vinculado = null,
      notas = null,
    } = body;

    if (!id || !concepto) {
      sendError(res, 400, 'Se requiere id y concepto.');
      return;
    }

    const pool = getPool();
    const [result] = await pool.execute(
      `UPDATE conceptos_presupuesto
       SET concepto = ?, categoria = ?, costo_total_estimado = ?, es_cubierto_por_padrinos = ?,
           responsable_pago = ?, grupo_kit_vinculado = ?, notas = ?
       WHERE id = ?`,
      [
        concepto.trim(),
        categoria,
        Number(costo_total_estimado || 0),
        es_cubierto_por_padrinos ? 1 : 0,
        responsable_pago || 'Novios',
        grupo_kit_vinculado || null,
        notas || null,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      sendError(res, 404, 'Concepto no encontrado.');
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
    const [result] = await pool.execute('DELETE FROM conceptos_presupuesto WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      sendError(res, 404, 'Concepto no encontrado.');
      return;
    }
    sendJson(res, 200, { deleted: true, id: Number(id) });
  },
});
