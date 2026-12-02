import { describe, expect, it } from "vitest"
import { AnaliseMensalInMemoryRepository } from "../../../database/inMemory/AnaliseMensalInMemoryRepository.ts"
import { AnalisesMensais } from "../../entities/analisesMensais.ts"
import { DeleteAnaliseMensal } from "./DeleteAnaliseMensal.ts"

function criarAnalise(usuarioId: string, mes: number) {
  return new AnalisesMensais({
    usuarioId,
    mes,
    ano: 2026,
    diasEsperadosEmpresa: 0,
    diasEsperadosInstituicao: 0,
    diasCumpridosEmpresa: 0,
    diasCumpridosInstituicao: 0,
    atrasos: 0,
    geradoEm: new Date(),
  })
}

describe("DeleteAnaliseMensal Use Case", () => {
  it("deletes multiple analyses by their ids", async () => {
    const repository = new AnaliseMensalInMemoryRepository()
    const first = criarAnalise("u1", 1)
    const second = criarAnalise("u2", 2)
    const remaining = criarAnalise("u3", 3)
    await repository.create(first)
    await repository.create(second)
    await repository.create(remaining)

    const deletedCount = await new DeleteAnaliseMensal(repository).execute({
      ids: [first.id, second.id],
    })

    expect(deletedCount).toBe(2)
    expect(repository.items.map((analysis) => analysis.id)).toEqual([remaining.id])
  })

  it("limits deletion to the requested user when a user id is provided", async () => {
    const repository = new AnaliseMensalInMemoryRepository()
    const owned = criarAnalise("u1", 1)
    const otherUsers = criarAnalise("u2", 2)
    await repository.create(owned)
    await repository.create(otherUsers)

    const deletedCount = await new DeleteAnaliseMensal(repository).execute({
      ids: [owned.id, otherUsers.id],
      usuarioId: "u1",
    })

    expect(deletedCount).toBe(1)
    expect(repository.items.map((analysis) => analysis.id)).toEqual([otherUsers.id])
  })

  it("rejects an empty list", async () => {
    const repository = new AnaliseMensalInMemoryRepository()

    await expect(new DeleteAnaliseMensal(repository).execute({ ids: [] }))
      .rejects.toThrow("Selecione pelo menos um selo para excluir.")
  })
})
