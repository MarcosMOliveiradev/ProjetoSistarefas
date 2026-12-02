import { api } from "@/lib/Axios";

export async function findUser() {
  const { data } = await api.get(`/user/find`)

  return data;
}