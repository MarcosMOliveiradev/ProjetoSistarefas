import { api } from "@/lib/Axios";

export async function topAtividade(userId: string) {
  const { data } = await api.get(`/tarefas/topactive/${userId}`)

  return data;
}