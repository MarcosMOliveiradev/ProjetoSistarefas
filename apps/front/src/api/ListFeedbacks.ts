import { api } from "@/lib/Axios";

  export async function listFeedback() {
    const response = await api.get('/feedback/list')

    return response.data
  }