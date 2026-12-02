import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { Grupo } from '../../application/entities/grupo.ts'
import { UserGrupos } from '../../application/entities/userGrupos.ts'
import { User } from '../../application/entities/User.ts'
import { turnoEnum } from '../../application/entities/Roles.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { UserGrupoDrizzleRepository } from './UserGrupoRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('UserGrupoDrizzleRepository - Integration', () => {
  it('links a user to a group and updates link dates', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const user = new User({ name: 'User group integration', matricula: 1_100_000_006, password: 'test', avatarUrl: null, ativado: true, turno: turnoEnum.MANHA })
    const group = new Grupo({ nome: 'Grupo de vínculo', diasEmpresa: [1], diasInstituicao: [2], dataInicio: new Date('2025-01-01T00:00:00Z') })
    const link = new UserGrupos({ userId: user.id, grupoId: group.id, dataInicio: new Date('2025-01-01T00:00:00Z') })
    const repository = new UserGrupoDrizzleRepository()
    try {
      await db.insert(schema.user).values({ id: user.id, name: user.name, matricula: user.matricula, password: user.password, avatarUrl: user.avata, ativado: true, turno: user.turno })
      await db.insert(schema.grupos).values({ id: group.id, nome: group.nome, diasEmpresa: group.diasEmpresa, diasInstituicao: group.diasInstituicao, dataInicio: '2025-01-01' })
      await repository.vincular(link)
      expect(await repository.findGrupoAtivo(user.id, new Date('2025-02-01T00:00:00Z'))).toMatchObject({ id: link.id, grupoId: group.id })
      expect(await repository.findGrupoAtivoDoUsuario(user.id)).toMatchObject({ id: link.id })
      expect(await repository.findAtivosPorData(new Date('2025-02-01T00:00:00Z'))).toEqual(expect.arrayContaining([expect.objectContaining({ userId: user.id, grupoId: group.id })]))
      await repository.encerrarVinculo(link.id, new Date('2025-03-01T00:00:00Z'))
      expect(await repository.findHistoricoDoUsuario(user.id)).toEqual(expect.arrayContaining([expect.objectContaining({ id: link.id, dataFim: '2025-03-01' })]))
    } finally {
      await db.delete(schema.userGrupos).where(eq(schema.userGrupos.id, link.id))
      await db.delete(schema.grupos).where(eq(schema.grupos.id, group.id))
      await db.delete(schema.user).where(eq(schema.user.id, user.id))
    }
  })
})
