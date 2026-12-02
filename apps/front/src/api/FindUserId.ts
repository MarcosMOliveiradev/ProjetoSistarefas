import { api } from "@/lib/Axios";

export async function findUserId(id: string) {
    const { data } = await api.get(`/user/findid/${id}`)
  
    return data;
}