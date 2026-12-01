import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { Feedback, feedbackOptions } from '../../application/entities/Feedback.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { FeedbackDrizzleRepository } from './FeedbackDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('FeedbackDrizzleRepository - Integration', () => {
  it('creates, retrieves and updates feedback status', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const repository = new FeedbackDrizzleRepository()
    const feedback = new Feedback({ conteudo: 'Feedback de integração', nome: 'Teste', status: feedbackOptions.ANALIZANDO })
    try {
      await repository.create(feedback)
      expect(await repository.findById(feedback.id)).toMatchObject({ id: feedback.id, conteudo: feedback.conteudo })
      expect(await repository.findAll()).toEqual(expect.arrayContaining([expect.objectContaining({ id: feedback.id })]))
      await repository.updateStatus(feedbackOptions.CONCLUIDO, feedback.id)
      expect(await repository.findById(feedback.id)).toMatchObject({ status: feedbackOptions.CONCLUIDO })
    } finally { await db.delete(schema.feedback).where(eq(schema.feedback.id, feedback.id)) }
  })
})
