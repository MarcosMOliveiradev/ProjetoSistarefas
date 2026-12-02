import type { userDTO } from "@/dtos/UserDto"
import { api } from "../lib/Axios"

export async function getProfile() {
  const response = await api.get<userDTO>('/user/profile')

  return response.data
}
