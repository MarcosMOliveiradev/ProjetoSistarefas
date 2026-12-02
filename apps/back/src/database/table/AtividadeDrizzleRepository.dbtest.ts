import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { Atividade } from '../../application/entities/Atividade.ts'
import { User } from '../../application/entities/User.ts'
import { turnoEnum } from '../../application/entities/Roles.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { AtividadeDrizzleRepository } from './AtividadeDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())

describe('AtividadeDrizzleRepository - Integration', () => {
  it('creates and finds activities by code', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const user = new User({ name: 'Atividade integration', matricula: 1_100_000_001, password: 'test', avatarUrl: null, ativado: true, turno: turnoEnum.MANHA })
    const code = 1_900_000_001
    const repository = new AtividadeDrizzleRepository()
    try {
      await db.insert(schema.user).values({ id: user.id, name: user.name, matricula: user.matricula, password: user.password, avatarUrl: user.avata, ativado: true, turno: user.turno })
      const created = await repository.create(new Atividade({ cod_atividade: code, descricao: 'Atividade de integração', setor: 'TESTE', tempoMedio: 10, ativado: true, userId: user.id }))
      expect(created).toMatchObject({ cod_atividade: code, descricao: 'Atividade de integração' })
      expect(await repository.findForCod(code)).toMatchObject({ cod_atividade: code })
      expect(await repository.find()).toEqual(expect.arrayContaining([expect.objectContaining({ cod_atividade: code })]))
    } finally {
      await db.delete(schema.atividade).where(eq(schema.atividade.cod_atividade, code))
      await db.delete(schema.user).where(eq(schema.user.id, user.id))
    }
  })
})
