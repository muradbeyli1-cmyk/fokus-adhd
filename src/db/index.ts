import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
  __arenaDbTablesInitialized?: Promise<void>;
};

const initSql = `
CREATE TABLE IF NOT EXISTS "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "full_name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "password_hash" text NOT NULL,
  "organization" text DEFAULT '' NOT NULL,
  "title" text DEFAULT 'Mütəxəssis' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE IF NOT EXISTS "clients" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "full_name" text NOT NULL,
  "birth_date" text NOT NULL,
  "gender" text NOT NULL,
  "notes" text DEFAULT '' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE IF NOT EXISTS "assessments" (
  "id" serial PRIMARY KEY NOT NULL,
  "client_id" integer NOT NULL REFERENCES "clients"("id") ON DELETE cascade,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "token" text NOT NULL UNIQUE,
  "version" text NOT NULL,
  "age_at_test" integer NOT NULL,
  "status" text DEFAULT 'gozleyir' NOT NULL,
  "quick" boolean DEFAULT false NOT NULL,
  "stages" jsonb,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "completed_at" timestamp
);
CREATE TABLE IF NOT EXISTS "leads" (
  "id" serial PRIMARY KEY NOT NULL,
  "full_name" text NOT NULL,
  "phone" text NOT NULL,
  "email" text DEFAULT '' NOT NULL,
  "city" text DEFAULT '' NOT NULL,
  "organization" text DEFAULT '' NOT NULL,
  "message" text DEFAULT '' NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);
`;

function getPool(): Pool {
  if (!globalForDb.__arenaNextJsPostgresqlPool) {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      throw new Error("DATABASE_URL is required");
    }
    const rawPool = new Pool({
      connectionString: databaseUrl,
    });

    globalForDb.__arenaDbTablesInitialized = rawPool
      .query(initSql)
      .then(() => {})
      .catch((err) => {
        console.error("DB init error:", err);
      });

    globalForDb.__arenaNextJsPostgresqlPool = new Proxy(rawPool, {
      get(target, prop, receiver) {
        if (prop === "query") {
          return async (...args: any[]) => {
            if (globalForDb.__arenaDbTablesInitialized) {
              await globalForDb.__arenaDbTablesInitialized;
            }
            return (target.query as any)(...args);
          };
        }
        const val = Reflect.get(target, prop, receiver);
        return typeof val === "function" ? val.bind(target) : val;
      },
    });
  }
  return globalForDb.__arenaNextJsPostgresqlPool;
}

export const pool = new Proxy({} as Pool, {
  get(_, prop) {
    return (getPool() as any)[prop];
  },
});

export const db = new Proxy({} as ReturnType<typeof drizzle>, {
  get(_, prop) {
    return (drizzle(getPool()) as any)[prop];
  },
});
