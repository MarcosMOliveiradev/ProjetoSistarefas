import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { Kanban } from '../../application/entities/kanban.ts'
import { kanbanStatusEnum, turnoEnum } from '../../application/entities/Roles.ts'
import { User } from '../../application/entities/User.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { KanbanDrizzleRepository } from './KanbanDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('KanbanDrizzleRepository - Integration', () => {
  it('creates, queries and transitions a kanban task', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const user = new User({ name: 'Kanban integration', matricula: 1_100_000_009, password: 'test', avatarUrl: null, ativado: true, turno: turnoEnum.MANHA })
    const board = Kanban.create({ titulo: 'Kanban de integração', descricao: 'Teste de integração', codAtividades: 900_001, criadoPor: user.id, criadoEm: new Date() })
    const repository = new KanbanDrizzleRepository()
    try {
      await db.insert(schema.user).values({ id: user.id, name: user.name, matricula: user.matricula, password: user.password, avatarUrl: user.avata, ativado: true, turno: user.turno })
      await db.insert(schema.atividade).values({ cod_atividade: 900_001, descricao: 'Kanban atividade', setor: 'TESTE', tempo_medio: 10, usuarioId: user.id })
      await repository.create(board)
      expect(await repository.findById(board.id)).toMatchObject({ id: board.id, titulo: board.titulo })
      expect(await repository.findStatus(kanbanStatusEnum.TODO)).toEqual(expect.arrayContaining([expect.objectContaining({ id: board.id })]))
      await repository.updateDetails(board.id, { titulo: 'Kanban atualizado' })
      await repository.start(board.id, user.id)
      expect(await repository.findById(board.id)).toMatchObject({ titulo: 'Kanban atualizado', status: kanbanStatusEnum.IN_PROGRESS })
      await repository.finish(board.id, user.id)
      expect(await repository.findById(board.id)).toMatchObject({ status: kanbanStatusEnum.DONE })
      await repository.delete(board.id)
    } finally {
      await db.delete(schema.kanban).where(eq(schema.kanban.id, board.id))
      await db.delete(schema.atividade).where(eq(schema.atividade.cod_atividade, 900_001))
      await db.delete(schema.user).where(eq(schema.user.id, user.id))
    }
  })
})
