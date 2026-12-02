import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { Grupo } from '../../application/entities/grupo.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { GrupoDrizzleRepository } from './GrupoDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('GrupoDrizzleRepository - Integration', () => {
  it('creates, finds, updates and deletes a group', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const repository = new GrupoDrizzleRepository()
    const grupo = new Grupo({ nome: 'Grupo integração', diasEmpresa: [1, 3], diasInstituicao: [2, 4], dataInicio: new Date('2025-01-01T00:00:00Z') })
    try {
      await repository.create(grupo)
      expect(await repository.findById(grupo.id)).toMatchObject({ id: grupo.id, nome: grupo.nome })
      expect(await repository.findGrupById(grupo.id)).toMatchObject({ id: grupo.id })
      expect(await repository.findAtivoByDate(grupo.dataInicio)).toEqual(expect.arrayContaining([expect.objectContaining({ id: grupo.id })]))
      await repository.update({ id: grupo.id, name: 'Grupo atualizado', diasEmpresa: [1, 3], diasInstituicao: [2, 4], dataFim: new Date('2025-12-31T00:00:00Z') })
      expect(await repository.findById(grupo.id)).toMatchObject({ nome: 'Grupo atualizado' })
    } finally { await repository.delete(grupo.id); await db.delete(schema.grupos).where(eq(schema.grupos.id, grupo.id)) }
  })
})
