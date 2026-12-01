import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { Tarefas } from '../../application/entities/tarefa.ts'
import { User } from '../../application/entities/User.ts'
import { turnoEnum } from '../../application/entities/Roles.ts'
import { env } from '../../lib/env.ts'
import { db, closeDatabaseConnection } from '../connection.ts'
import { schema } from '../drizzle/index.ts'
import { TarefasDrizzleRepository } from './TarefasDrizzleRepository.ts'

afterAll(async () => closeDatabaseConnection())
describe('TarefasDrizzleRepository - Integration', () => {
  it('creates, queries, updates and counts a task', async () => {
    const databaseName = new URL(env.DATABASE_URL).pathname.slice(1).toLowerCase()
    if (env.NODE_ENV !== 'test' || !databaseName.endsWith('_test')) throw new Error('Integration tests must use NODE_ENV=test and a database ending in _test.')
    const user = new User({ name: 'Tarefas integration', matricula: 1_100_000_010, password: 'test', avatarUrl: null, ativado: true, turno: turnoEnum.MANHA })
    const code = 900_002
    const date = '03/02/2025'
    const task = new Tarefas({ data: date, item: 1, codAtividade: code, qtdFolha: 2, idDocumento: 'DOC-TEST', hInicio: 480, hTermino: 540, nAtendimento: 1, ativado: true, userId: user.id })
    const repository = new TarefasDrizzleRepository()
    try {
      await db.insert(schema.user).values({ id: user.id, name: user.name, matricula: user.matricula, password: user.password, avatarUrl: user.avata, ativado: true, turno: user.turno })
      await db.insert(schema.atividade).values({ cod_atividade: code, descricao: 'Tarefa de integração', setor: 'TESTE', tempo_medio: 60, usuarioId: user.id })
      expect(await repository.create(task)).toMatchObject({ id: task.id, item: 1 })
      expect(await repository.findById(task.id)).toMatchObject({ tarefas: { id: task.id } })
      expect(await repository.listTarefas(date, user.id)).toEqual(expect.arrayContaining([expect.objectContaining({ tarefas: expect.objectContaining({ id: task.id }) })]))
      expect(await repository.listTarefasByDateInterval(date, date, user.id)).toHaveLength(1)
      expect(await repository.contagem(user.id)).toMatchObject({ total: 1 })
      expect(await repository.contagemCodigo(user.id, code)).toMatchObject({ codigo: code, total: 1 })
      expect(await repository.countDepartment(user.id, 'TESTE')).toMatchObject({ setor: 'TESTE', total: 1 })
      expect(await repository.totalTarefas()).toMatchObject({ total: expect.any(Number) })
      await repository.updateTarefa({ id: task.id, data: date, item: 2, codAtividade: code, idDocumento: 'DOC-UPDATED', qtdFolha: 3, h_inicio: 480, h_termino: 600, nAtendimento: 2 })
      expect(await repository.findById(task.id)).toMatchObject({ tarefas: { item: 2, id_documento: 'DOC-UPDATED' } })
      await repository.deleteTarefa(task.id, false, user.id)
      expect(await repository.listTarefas(date, user.id)).toHaveLength(0)
    } finally {
      await db.delete(schema.tarefas).where(eq(schema.tarefas.id, task.id))
      await db.delete(schema.atividade).where(eq(schema.atividade.cod_atividade, code))
      await db.delete(schema.user).where(eq(schema.user.id, user.id))
    }
  })
})
