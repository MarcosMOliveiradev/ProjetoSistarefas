import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { AnalisesMensais } from '../../application/entities/analisesMensais.ts'
import { User } from '../../application/entities/User.ts'
import { turnoEnum } from '../../application/entities/Roles.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { AnaliseMensalDrizzleRepository } from './AnaliseMensalDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('AnaliseMensalDrizzleRepository - Integration', () => {
  it('creates and retrieves a monthly analysis', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const user = new User({ name: 'Análise integration', matricula: 1_100_000_005, password: 'test', avatarUrl: null, ativado: true, turno: turnoEnum.MANHA })
    const analysis = new AnalisesMensais({ usuarioId: user.id, mes: 1, ano: 2024, diasEsperadosEmpresa: 20, diasCumpridosEmpresa: 20, diasEsperadosInstituicao: 0, diasCumpridosInstituicao: 0, atrasos: 0, geradoEm: new Date() })
    const repository = new AnaliseMensalDrizzleRepository()
    try {
      await db.insert(schema.user).values({ id: user.id, name: user.name, matricula: user.matricula, password: user.password, avatarUrl: user.avata, ativado: true, turno: user.turno })
      await repository.create(analysis)
      expect(await repository.findByUserAndPeriod(user.id, 1, 2024)).toMatchObject({ id: analysis.id, usuarioId: user.id })
      expect(await repository.findAnaliseComAtrasos(user.id, 1, 2024)).toMatchObject({ id: analysis.id })
      expect(await repository.findAnaliseForPeriod(1, 2024)).toEqual(expect.arrayContaining([expect.objectContaining({ id: analysis.id, matricula: user.matricula })]))
      expect(await repository.findHistoricoUsuario(user.id)).toEqual(expect.arrayContaining([expect.objectContaining({ id: analysis.id })]))
    } finally {
      await db.delete(schema.analisesMensais).where(eq(schema.analisesMensais.id, analysis.id))
      await db.delete(schema.user).where(eq(schema.user.id, user.id))
    }
  })
})
