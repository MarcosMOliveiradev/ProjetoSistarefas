import { AnaliseMensalDrizzleRepository } from "../../../../database/table/AnaliseMensalDrizzleRepository.ts";
import { DeleteAnaliseMensal } from "../DeleteAnaliseMensal.ts";

export function makeDeleteAnaliseMensal() {
  const analiseRepository = new AnaliseMensalDrizzleRepository()
  return new DeleteAnaliseMensal(analiseRepository)
}
