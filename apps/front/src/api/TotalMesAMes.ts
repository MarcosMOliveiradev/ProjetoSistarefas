import { api } from "@/lib/Axios";

export async function totalMeses(userId: string) {
  const { data } = await api.get(`/tarefas/totalmeses/${userId}`)

  return data;
}