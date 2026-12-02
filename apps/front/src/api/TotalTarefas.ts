import { api } from "@/lib/Axios";

export async function totalTarefas() {
  const { data } = await api.get(`/tarefas/total`)

  return data;
}