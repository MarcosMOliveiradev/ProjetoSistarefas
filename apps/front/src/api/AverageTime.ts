import { api } from "@/lib/Axios";

export async function averageTime(userId: string) {
  const { data } = await api.get(`/tarefas/averagetime/${userId}`)

  return data;
}