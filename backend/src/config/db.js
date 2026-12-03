const mysql = require('mysql2/promise');
require('dotenv').config();

const isPostgres = process.env.DATABASE_URL && (process.env.DATABASE_URL.startsWith('postgres://') || process.env.DATABASE_URL.startsWith('postgresql://'));

let pool;

if (isPostgres) {
  const { Pool } = require('pg');
  const pgPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });

  pool = {
    async query(sqlText, params = []) {
      // 1. Convert backticks `table` to "table"
      let convertedSql = sqlText.replace(/`([^`]+)`/g, '"$1"');

      // 1b. Convert MySQL DATE_FORMAT(expr, 'fmt') to PostgreSQL TO_CHAR(expr, 'pg_fmt')
      convertedSql = convertedSql.replace(/DATE_FORMAT\s*\(\s*([^,]+?)\s*,\s*'([^']+)'\s*\)/gi, (_, expr, fmt) => {
        const pgFmt = fmt
          .replace(/%Y/g, 'YYYY')
          .replace(/%m/g, 'MM')
          .replace(/%d/g, 'DD')
          .replace(/%b/g, 'Mon')
          .replace(/%h/g, 'HH12')
          .replace(/%i/g, 'MI')
          .replace(/%p/g, 'AM');
        return `TO_CHAR(${expr}, '${pgFmt}')`;
      });

      // 2. Convert ? to $1, $2, etc.
      let paramIndex = 1;
      convertedSql = convertedSql.replace(/\?/g, () => `$${paramIndex++}`);

      // 3. For INSERT queries without RETURNING, append RETURNING id
      const isInsert = /^\s*INSERT\s+INTO/i.test(convertedSql);
      if (isInsert && !/RETURNING/i.test(convertedSql)) {
        convertedSql += ' RETURNING id';
      }

      const res = await pgPool.query(convertedSql, params);

      if (isInsert) {
        const resultInfo = {
          insertId: res.rows[0]?.id || 0,
          affectedRows: res.rowCount
        };
        return [resultInfo, res.fields];
      }

      return [res.rows, res.fields];
    },
    end() {
      return pgPool.end();
    }
  };
} else {
  const poolConfig = process.env.DATABASE_URL 
    ? {
        uri: process.env.DATABASE_URL,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        dateStrings: true,
        ssl: process.env.DB_SSL === 'false' ? undefined : { rejectUnauthorized: false }
      }
    : {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'mohit123',
        database: process.env.DB_NAME || 'construction_db',
        port: Number(process.env.DB_PORT) || 3306,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        dateStrings: true,
        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
      };

  pool = mysql.createPool(poolConfig);
}

module.exports = pool;

