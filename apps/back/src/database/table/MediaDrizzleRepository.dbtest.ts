import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { Media, CategoryEnum } from '../../application/entities/Media.ts'
import { Roles, turnoEnum } from '../../application/entities/Roles.ts'
import { User } from '../../application/entities/User.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { MediaDrizzleRepository } from './MediaDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('MediaDrizzleRepository - Integration', () => {
  it('creates, retrieves, lists by role and deletes media', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const user = new User({ name: 'Media integration', matricula: 1_100_000_002, password: 'test', avatarUrl: null, ativado: true, turno: turnoEnum.MANHA })
    const media = new Media({ titulo: 'Mídia de integração', description: 'Teste', category: CategoryEnum.INFORMATICA, url: 'https://example.test/media', costumerId: user.id })
    const repository = new MediaDrizzleRepository()
    try {
      await db.insert(schema.user).values({ id: user.id, name: user.name, matricula: user.matricula, password: user.password, avatarUrl: user.avata, ativado: true, turno: user.turno })
      await repository.create(media)
      await db.insert(schema.mediaRoles).values({ mediaId: media.id, role: Roles.INFORMATICA })
      expect(await repository.findID(media.id)).toMatchObject({ id: media.id, titulo: media.titulo })
      expect(await repository.find(Roles.INFORMATICA)).toEqual(expect.arrayContaining([expect.objectContaining({ media: expect.objectContaining({ id: media.id }) })]))
      await repository.delete(media.id)
      expect(await repository.findID(media.id)).toBeUndefined()
    } finally {
      await db.delete(schema.media).where(eq(schema.media.id, media.id))
      await db.delete(schema.user).where(eq(schema.user.id, user.id))
    }
  })
})
