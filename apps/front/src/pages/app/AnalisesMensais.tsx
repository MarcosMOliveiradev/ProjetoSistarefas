import { Button } from "@/components/ui/Button"
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/Form"
import { Input } from "@/components/ui/Input"
import { ScrollArea } from "@/components/ui/ScrollArea"
import { Spinner } from "@/components/ui/Spinner"
import { Checkbox } from "@/components/ui/Checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/Table"
import type { analisesDTO } from "@/dtos/AnaliseDTO"
import type { userDTO } from "@/dtos/UserDto"
import { api } from "@/lib/Axios"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { Helmet } from "react-helmet-async"
import { useForm } from "react-hook-form"
import { PiMedalFill } from "react-icons/pi"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"
import z from "zod"

const criarSeloSchema = z.object({
  mes: z.coerce.number().min(1).max(12),
  ano: z.coerce.number().min(2024),
})

export function AnalisesMensais() {
  const form = useForm<z.infer<typeof criarSeloSchema>>({
    resolver: zodResolver(criarSeloSchema),
    defaultValues: {
      mes: new Date().getMonth(),
      ano: new Date().getFullYear(),
    },
  })

  const [periodo, setPeriodo] = useState<z.infer<typeof criarSeloSchema>>({
    mes: new Date().getMonth() + 1,
    ano: new Date().getFullYear()
  })
  const [selosSelecionados, setSelosSelecionados] = useState<string[]>([])

  // Buscar dados do usuário logado
  const queryClient = useQueryClient()
  const user = queryClient.getQueryData<userDTO>(['profile'])

  // Definir o userId a ser consultado
  const isInformatica = user?.user_roles.role === "INFORMATICA"

  const { data: analises, isPending } = useQuery<analisesDTO[]>({
      queryKey: [
        "analise",
        periodo.mes,
        periodo.ano
      ],
      queryFn:  async () => {
        const { data } = await api.post("/analise/findAnalises", {
          mes: periodo.mes,
          ano: periodo.ano
        })
        return data
      }
    })

  const excluirSelosMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const { data } = await api.delete<{ deletedCount: number }>("/analise/delete", {
        data: { ids },
      })
      return data.deletedCount
    },
    onSuccess: async (deletedCount) => {
      await queryClient.invalidateQueries({ queryKey: ["analise", periodo.mes, periodo.ano] })
      setSelosSelecionados([])
      toast.success(`${deletedCount} selo(s) excluído(s).`)
    },
    onError: () => toast.error("Não foi possível excluir os selos."),
  })

  function excluirSelos(ids: string[]) {
    if (ids.length === 0 || excluirSelosMutation.isPending) return
    const confirmacao = ids.length === 1
      ? "Deseja excluir este selo?"
      : `Deseja excluir os ${ids.length} selos selecionados?`
    if (window.confirm(confirmacao)) excluirSelosMutation.mutate(ids)
  }

  function alternarSelecao(id: string) {
    setSelosSelecionados((atuais) =>
      atuais.includes(id) ? atuais.filter((selecionado) => selecionado !== id) : [...atuais, id]
    )
  }

  function onSubmit(data: z.infer<typeof criarSeloSchema>) {
    setSelosSelecionados([])
    setPeriodo(data)
  }

  function getPrimeiroESegundoNome(nomeCompleto: string) {
    if (!nomeCompleto) return ""

    const partes = nomeCompleto.trim().split(/\s+/)

    if (partes.length === 1) return partes[0]

    const conectores = ["de", "do", "da", "dos", "das"]

    if (conectores.includes(partes[1].toLowerCase()) && partes.length >= 3) {
      return `${partes[0]} ${partes[1]} ${partes[2]}`
    }

    return `${partes[0]} ${partes[1]}`
  }

  return (
    <div className="m-10 h-[80%]">
      <Helmet title="ANALISES MENSAIS"/>
      {isInformatica && (
        <div className="flex justify-around items-center">
           <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="grid grid-cols-2 gap-4"
              >
                {/* MÊS */}
                <FormField
                  name="mes"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mês</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Selecione o mês"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
    
                {/* ANO */}
                <FormField
                  name="ano"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ano</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Selecione o ano"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
    
                {/* BOTÃO */}
                <Button
                  type="submit"
                  className="col-span-2 cursor-pointer"
                  disabled={isPending}
                >
                  {isPending ? "Criando..." : "Salvar"}
                </Button>
              </form>
            </Form>
        </div>
      )}

      <h1>Consultar Selos</h1>
      {isInformatica && selosSelecionados.length > 1 && (
        <Button
          variant="destructive"
          className="my-3"
          onClick={() => excluirSelos(selosSelecionados)}
          disabled={excluirSelosMutation.isPending}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          {excluirSelosMutation.isPending ? "Excluindo..." : `Excluir ${selosSelecionados.length} selos`}
        </Button>
      )}
      <ScrollArea className="h-[60%] border rounded">
        <div className="w-full overflow-x-auto">
        <Table className="min-w-[1000px] text-xs sm:text-sm">
          <TableHeader>
            <TableRow>
              <TableHead className="text-center text-xs sm:text-sm">Nome</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">Mat.</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">Mês</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">Ano</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">Presença E.</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">Faltas E.</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">Atrasos E.</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">% participação E.</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">Presença I.</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">Faltas I.</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">% participação I.</TableHead>
              <TableHead className="text-center text-xs sm:text-sm">Selos</TableHead>
              {isInformatica && <TableHead className="text-center text-xs sm:text-sm">Excluir</TableHead>}
            </TableRow>
          </TableHeader>

          <TableBody>
            {isPending && <Spinner />}
            {analises?.length === 0 && (
              <TableRow>
                <TableCell colSpan={isInformatica ? 13 : 12} className="text-center">
                  Nenhuma presença encontrada
                </TableCell>
              </TableRow>
            )}

            {analises?.map((dados) => (
              <TableRow
                key={dados.id}
                className="text-center"
              >
                <TableCell className="text-left ml-4">{getPrimeiroESegundoNome(dados.usuario)}</TableCell>
                <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{dados.matricula}</TableCell>
                <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{dados.mes}</TableCell>
                <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{dados.ano}</TableCell>
                <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{dados.diasCumpridosEmpresa}</TableCell>
                <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{dados.diasEsperadosEmpresa - dados.diasCumpridosEmpresa}</TableCell>
                <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{dados.atrasos}</TableCell>
                <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{dados.percentualEmpresa}</TableCell>
                <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{dados.diasCumpridosInstituicao}</TableCell>
                <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{dados.diasEsperadosInstituicao- dados.diasCumpridosInstituicao}</TableCell>
                <TableCell className="text-xs sm:text-sm px-2 sm:px-4">{dados.percentualIntituicao}</TableCell>
                <TableCell className={ `flex justify-center gap-4 text-xs sm:text-sm px-2 sm:px-4
                  ${dados.selo === "VERDE" ? ' text-green-800' 
                  : dados.selo === "VERMELHO" ? 'text-red-800' 
                  : dados.selo === "DOURADO" ? 'text-gold' : ''}`
                }>
                  <PiMedalFill  className={`w-[1rem] h-[1rem] m-0
                    ${dados.selo === "VERDE" ? ' text-green-800' 
                    : dados.selo === "VERMELHO" ? 'text-red-800' 
                    : dados.selo === "DOURADO" ? 'text-gold' : ''}`} />
                  {
                    dados.selo
                  }
                </TableCell>
                {isInformatica && (
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <Checkbox
                        aria-label={`Selecionar selo de ${dados.usuario}`}
                        checked={selosSelecionados.includes(dados.id)}
                        onCheckedChange={() => alternarSelecao(dados.id)}
                        disabled={excluirSelosMutation.isPending}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Excluir selo de ${dados.usuario}`}
                        onClick={() => excluirSelos([dados.id])}
                        disabled={excluirSelosMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
        </div>
      </ScrollArea>
    </div>
  )
}
