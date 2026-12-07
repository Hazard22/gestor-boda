import { isRequestAuthenticated } from './auth.js';

export function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export function sendError(res, status, message) {
  sendJson(res, status, { error: message });
}

export async function parseBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

const WRITE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Wraps a Vercel serverless handler with method routing, write auth guard, and error handling.
 */
export function createHandler(handlers, { requireAuthOnWrite = true } = {}) {
  return async (req, res) => {
    const method = (req.method || 'GET').toUpperCase();

    if (method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    const handler = handlers[method];
    if (!handler) {
      sendError(res, 405, `Método ${method} no permitido`);
      return;
    }

    if (requireAuthOnWrite && WRITE_METHODS.has(method) && !isRequestAuthenticated(req)) {
      sendError(res, 401, 'Sesión expirada o no autorizada. Ingresa la contraseña maestra para editar.');
      return;
    }

    try {
      await handler(req, res);
    } catch (err) {
      console.error(`[API Error] ${method} ${req.url}:`, err);
      sendError(res, 500, err.message || 'Error interno del servidor');
    }
  };
}
