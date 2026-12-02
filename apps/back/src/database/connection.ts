import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

import { env } from '../lib/env.ts'
import { schema } from './drizzle/index.ts'

const client = postgres(env.DATABASE_URL)

export const db = drizzle(client, { schema })

// Encerra a conexão com PostgreSQL.
// Utilizado principalmente após os testes de integração.
export async function closeDatabaseConnection() {
  await client.end()
}