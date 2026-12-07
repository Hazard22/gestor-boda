import fs from 'node:fs';
import path from 'node:path';

let loaded = false;

/**
 * Loads .env.local or .env in local development if variables are not already injected.
 */
export function ensureEnvLoaded() {
  if (loaded) return;
  loaded = true;

  if (process.env.DB_USER && process.env.ADMIN_PASSWORD) {
    return;
  }

  for (const filename of ['.env.local', '.env']) {
    const filePath = path.resolve(process.cwd(), filename);
    if (fs.existsSync(filePath)) {
      try {
        process.loadEnvFile(filePath);
      } catch {
        // Ignore if file cannot be parsed or env is already populated
      }
    }
  }
}
