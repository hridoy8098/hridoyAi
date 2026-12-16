import mysql from "mysql2/promise";

const globalForDb = globalThis;

export function getPool() {
  if (!globalForDb.__hridoyDbPool) {
    globalForDb.__hridoyDbPool = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "hridoy_ai",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: "utf8mb4",
      dateStrings: true,
      timezone: "Z",
    });
  }
  return globalForDb.__hridoyDbPool;
}

export async function dbQuery(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}
