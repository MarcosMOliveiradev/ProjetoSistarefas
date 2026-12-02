import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeDeleteAnaliseMensal } from "../../application/useCase/analiseMensal/factories/make-delete-analise-mensal.ts";
import { getUser } from "../../application/useCase/user/function/user.ts";

export async function deleteAnaliseMensalController(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const { ids } = z.object({
    ids: z.array(z.string().min(1)).min(1).max(100),
  }).parse(request.body)

  const userId = request.user.sub
  const user = await getUser(userId)
  if (!user || "message" in user) {
    return reply.status(401).send({ message: "Você não tem permissão" })
  }
  if (user.user_roles.role !== "INFORMATICA") {
    return reply.status(403).send({ message: "Apenas usuários de Informática podem excluir selos" })
  }

  try {
    const deleteAnaliseMensal = makeDeleteAnaliseMensal()
    const deletedCount = await deleteAnaliseMensal.execute({
      ids: [...new Set(ids)],
    })

    return reply.status(200).send({ deletedCount })
  } catch (error) {
    return reply.status(400).send({ message: (error as Error).message })
  }
}
