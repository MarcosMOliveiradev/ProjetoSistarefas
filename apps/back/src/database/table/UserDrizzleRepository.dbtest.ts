
import { afterAll, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'

import { User } from '../../application/entities/User.ts'
import { Roles, turnoEnum } from '../../application/entities/Roles.ts'

import { env } from '../../lib/env.ts'

import {
  db,
  closeDatabaseConnection,
} from '../connection.ts'

import { schema } from '../drizzle/index.ts'
import { UserDrizzleRepository } from './UserDrizzleRepository.ts'

// Instância real do repositório
const repository = new UserDrizzleRepository()

// Encerra a conexão quando a suíte terminar
afterAll(async () => {
  await closeDatabaseConnection()
})

describe('UserDrizzleRepository - Integration', () => {

  it('should create and find a user in PostgreSQL', async () => {

    // Proteção para impedir execução acidental
    // contra um banco de desenvolvimento ou produção.
    const databaseName = new URL(env.DATABASE_URL)
      .pathname
      .slice(1)
      .toLowerCase()

    if (
      env.NODE_ENV !== 'test' ||
      !databaseName.endsWith('_test')
    ) {
      throw new Error(
        'Integration tests must use NODE_ENV=test and a database ending in _test.'
      )
    }

    // Matrícula aleatória para evitar conflito
    // com outros registros de teste.
    const matricula =
      1_000_000_000 + Math.floor(Math.random() * 1_000_000_000)

    // Cria uma entidade User real
    const newUser = new User({
      name: 'Usuario de integracao',
      matricula,
      password: 'senha-hash-de-teste',
      avatarUrl: null,
      ativado: true,
      turno: turnoEnum.MANHA,
    })

    try {

      // 1. Insere o usuário no PostgreSQL
      const createdUser = await repository.create(newUser)

      expect(createdUser).toMatchObject({
        id: newUser.id,
        name: newUser.name,
        matricula: newUser.matricula,
        ativado: true,
      })

      // 2. Cria o vínculo entre usuário e perfil
      await db.insert(schema.userRoles).values({
        userId: newUser.id,
        role: Roles.INFORMATICA,
      })

      // 3. Consulta o usuário utilizando o repositório
      const foundUser = await repository.findByMatricula(
        newUser.matricula
      )

      // 4. Confirma que o usuário foi recuperado
      expect(foundUser).toBeDefined()

      expect(foundUser.user).toMatchObject({
        id: newUser.id,
        name: newUser.name,
        matricula: newUser.matricula,
        turno: turnoEnum.MANHA,
        ativado: true,
      })

      // 5. Confirma o vínculo com o perfil
      expect(foundUser.user_roles).toMatchObject({
        userId: newUser.id,
        role: Roles.INFORMATICA,
      })

    } finally {

      // 6. Remove somente o usuário criado pelo teste.
      // O vínculo em user_roles é removido pelo CASCADE.
      await db
        .delete(schema.user)
        .where(eq(schema.user.id, newUser.id))

    }
  })
})
