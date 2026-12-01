import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { User } from '../../application/entities/User.ts'
import { turnoEnum } from '../../application/entities/Roles.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { KanbanColaboradoresDrizzleRepository } from './kanbanColaboradoresDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('KanbanColaboradoresDrizzleRepository - Integration', () => {
  it('adds a user as a kanban collaborator', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const user = new User({ name: 'Kanban collaborator integration', matricula: 1_100_000_004, password: 'test', avatarUrl: null, ativado: true, turno: turnoEnum.MANHA })
    const kanbanId = `integration-${user.id}`
    try {
      await db.insert(schema.user).values({ id: user.id, name: user.name, matricula: user.matricula, password: user.password, avatarUrl: user.avata, ativado: true, turno: user.turno })
      await db.insert(schema.kanban).values({ id: kanbanId, titulo: 'Kanban colaborador', descricao: 'Teste', criadoPor: user.id })
      await new KanbanColaboradoresDrizzleRepository().add(kanbanId, user.id)
      const [association] = await db.select().from(schema.kanbanColaboradores).where(eq(schema.kanbanColaboradores.kanbanId, kanbanId))
      expect(association).toMatchObject({ kanbanId, userId: user.id })
    } finally {
      await db.delete(schema.kanban).where(eq(schema.kanban.id, kanbanId))
      await db.delete(schema.user).where(eq(schema.user.id, user.id))
    }
  })
})
