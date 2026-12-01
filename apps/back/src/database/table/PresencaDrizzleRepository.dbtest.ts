import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { Presenca } from '../../application/entities/presenca.ts'
import { origemPresencaEnum, tipoEsperadoEnum, turnoEnum, statusPresencaEnum } from '../../application/entities/Roles.ts'
import { User } from '../../application/entities/User.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { PresencaDrizzleRepository } from './PresencaDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('PresencaDrizzleRepository - Integration', () => {
  it('creates, queries and updates a presence record', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const user = new User({ name: 'Presença integration', matricula: 1_100_000_008, password: 'test', avatarUrl: null, ativado: true, turno: turnoEnum.MANHA })
    const date = new Date('2025-02-03T00:00:00Z')
    const presence = new Presenca({ userId: user.id, data: date, tipoEsperado: tipoEsperadoEnum.EMPRESA, origem: origemPresencaEnum.MANUAL })
    const repository = new PresencaDrizzleRepository()
    try {
      await db.insert(schema.user).values({ id: user.id, name: user.name, matricula: user.matricula, password: user.password, avatarUrl: user.avata, ativado: true, turno: user.turno })
      await repository.create(presence)
      const saved = await repository.findByUserAndDate(user.id, date)
      expect(saved).toMatchObject({ userId: user.id, status: statusPresencaEnum.PENDENTE })
      expect(await repository.findPresencauser(user.id)).toHaveLength(1)
      expect(await repository.findResumoMesal(user.id, 2, 2025)).toHaveLength(1)
      expect(await repository.findByPendente(statusPresencaEnum.PENDENTE, date, date)).toEqual(expect.arrayContaining([expect.objectContaining({ userId: user.id })]))
      expect(await repository.findByUserAndPeriod(user.id, date, date)).toHaveLength(1)
      await repository.updateHoraEntrada(saved!.id, '08:00')
      await repository.updateStatus(saved!.id, statusPresencaEnum.PRESENTE)
      expect(await repository.findPresencaId(saved!.id)).toMatchObject({ id: saved!.id, status: statusPresencaEnum.PRESENTE, horaEntrada: '08:00:00' })
      expect(await repository.countDiasCumpridos(user.id, 2, 2025)).toBe(1)
    } finally {
      await db.delete(schema.presenca).where(eq(schema.presenca.userId, user.id))
      await db.delete(schema.user).where(eq(schema.user.id, user.id))
    }
  })
})
