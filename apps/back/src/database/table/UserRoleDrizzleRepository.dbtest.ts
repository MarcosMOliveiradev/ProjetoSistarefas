import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { Roles, turnoEnum } from '../../application/entities/Roles.ts'
import { User } from '../../application/entities/User.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { UserRoleDrizzleRepository } from './UserRoleDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('UserRoleDrizzleRepository - Integration', () => {
  it('creates a role association for a user', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const user = new User({ name: 'User role integration', matricula: 1_100_000_007, password: 'test', avatarUrl: null, ativado: true, turno: turnoEnum.MANHA })
    try {
      await db.insert(schema.user).values({ id: user.id, name: user.name, matricula: user.matricula, password: user.password, avatarUrl: user.avata, ativado: true, turno: user.turno })
      await new UserRoleDrizzleRepository().create(Roles.INFORMATICA, user.id)
      const [association] = await db.select().from(schema.userRoles).where(eq(schema.userRoles.userId, user.id))
      expect(association).toMatchObject({ userId: user.id, role: Roles.INFORMATICA })
    } finally { await db.delete(schema.user).where(eq(schema.user.id, user.id)) }
  })
})
