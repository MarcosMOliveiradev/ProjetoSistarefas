import type { AnaliseMensalRepository } from "../../repositories/AnaliseMensalRepository.ts";

interface DeleteAnaliseMensalRequest {
  ids: string[];
  usuarioId?: string;
}

export class DeleteAnaliseMensal {
  constructor(private analiseMensalRepository: AnaliseMensalRepository) {}

  async execute({ ids, usuarioId }: DeleteAnaliseMensalRequest) {
    if (ids.length === 0) {
      throw new Error("Selecione pelo menos um selo para excluir.")
    }

    return this.analiseMensalRepository.deleteMany(ids, usuarioId)
  }
}
