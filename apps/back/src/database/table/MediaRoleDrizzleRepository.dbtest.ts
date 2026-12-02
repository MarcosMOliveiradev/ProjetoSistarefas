import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { Media, CategoryEnum } from '../../application/entities/Media.ts'
import { Roles, turnoEnum } from '../../application/entities/Roles.ts'
import { User } from '../../application/entities/User.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { MediaRoleDrizzleRepository } from './MediaRoleDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('MediaRoleDrizzleRepository - Integration', () => {
  it('creates a role association for media', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const user = new User({ name: 'Media role integration', matricula: 1_100_000_003, password: 'test', avatarUrl: null, ativado: true, turno: turnoEnum.MANHA })
    const media = new Media({ titulo: 'Mídia role', category: CategoryEnum.INFORMATICA, url: 'https://example.test/role', costumerId: user.id })
    try {
      await db.insert(schema.user).values({ id: user.id, name: user.name, matricula: user.matricula, password: user.password, avatarUrl: user.avata, ativado: true, turno: user.turno })
      await db.insert(schema.media).values({ id: media.id, titulo: media.titulo, category: media.category, url: media.url, costumerId: media.costumerId })
      await new MediaRoleDrizzleRepository().create(Roles.INFORMATICA, media.id)
      const [association] = await db.select().from(schema.mediaRoles).where(eq(schema.mediaRoles.mediaId, media.id))
      expect(association).toMatchObject({ mediaId: media.id, role: Roles.INFORMATICA })
    } finally {
      await db.delete(schema.media).where(eq(schema.media.id, media.id))
      await db.delete(schema.user).where(eq(schema.user.id, user.id))
    }
  })
})
