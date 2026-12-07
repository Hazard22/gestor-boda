import { createHandler, parseBody, sendError, sendJson } from './_lib/http.js';
import { isRequestAuthenticated, signToken, verifyAdminPassword } from './_lib/auth.js';

export default createHandler(
  {
    GET: async (req, res) => {
      sendJson(res, 200, { authenticated: isRequestAuthenticated(req) });
    },
    POST: async (req, res) => {
      const { password } = await parseBody(req);
      if (!password) {
        sendError(res, 400, 'Ingresa la contraseña maestra.');
        return;
      }
      if (!verifyAdminPassword(password)) {
        sendError(res, 401, 'Contraseña incorrecta.');
        return;
      }
      const { token, expiresAt } = signToken();
      sendJson(res, 200, { authenticated: true, token, expiresAt });
    },
  },
  { requireAuthOnWrite: false }
);
