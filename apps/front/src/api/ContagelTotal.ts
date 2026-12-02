import { api } from "@/lib/Axios";

export async function contagem(userId: string) {
  const { data } = await api.get(`/tarefas/count/${userId}`)

  return data;
}