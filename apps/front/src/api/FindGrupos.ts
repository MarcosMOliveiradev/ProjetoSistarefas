import type { gruposDTO } from "@/dtos/GruposDTO";
import { api } from "@/lib/Axios";

export async function findGrupos() {
    const { data } = await api.get<gruposDTO[]>('/grupos/find')

    return data
}