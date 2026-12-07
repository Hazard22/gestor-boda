import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

try {
  process.loadEnvFile(path.resolve(process.cwd(), '.env.local'));
} catch {
  // Ignore if .env.local is absent
}

async function main() {
  const connectionConfig = process.env.DATABASE_URL
    ? { uri: process.env.DATABASE_URL, multipleStatements: true }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || 'boda_user',
        password: process.env.DB_PASSWORD || 'boda_pass',
        database: process.env.DB_NAME || 'boda_jd',
        multipleStatements: true,
      };

  const conn = await mysql.createConnection(connectionConfig);
  try {
    const schemaSql = await fs.readFile(path.join(__dirname, '01_schema.sql'), 'utf8');
    const seedSql = await fs.readFile(path.join(__dirname, '02_seed.sql'), 'utf8');

    console.log('Ejecutando 01_schema.sql...');
    await conn.query(schemaSql);
    console.log('Ejecutando 02_seed.sql...');
    await conn.query(seedSql);
    console.log('Base de datos inicializada correctamente.');
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('Error al inicializar la base de datos:', err);
  process.exit(1);
});
