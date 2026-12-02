import type { usersDTO } from "@/dtos/UserDto";
import { Button } from "./ui/Button";
import { Dialog, DialogContent, DialogHeader } from "./ui/Dialog";
import { useState } from "react";
import z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel } from "./ui/Form";
import { Input } from "./ui/Input";
import { Checkbox } from "./ui/Checkbox";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/Axios";
import { toast } from "sonner";
interface Props {
  user: usersDTO[]
  onClose: () => void
}

const criarSeloSchema = z.object({
  mes: z.coerce.number().min(1).max(12),
  ano: z.coerce.number().min(2024),
})

export function CriarSelo({ onClose, user }: Props) {
  const [usuariosSelecionados, setUsuariosSelecionados] = useState<string[]>([])
  const dataAtual = new Date()
  const mesAnterior = dataAtual.getMonth() === 0 ? 12 : dataAtual.getMonth()
  const anoAnalise = dataAtual.getMonth() === 0
    ? dataAtual.getFullYear() - 1
    : dataAtual.getFullYear()

  const form = useForm<z.infer<typeof criarSeloSchema>>({
    resolver: zodResolver(criarSeloSchema),
    defaultValues: {
      mes: mesAnterior,
      ano: anoAnalise,
    },
  })

  const criarSeloMutation = useMutation({
    mutationFn: async (dados: z.infer<typeof criarSeloSchema>) => {
      if (usuariosSelecionados.length === 0) {
        throw new Error("Selecione pelo menos um usuário")
      }

      const results = await Promise.allSettled(
        usuariosSelecionados.map((userId) =>
          api.post("/analise/create", {
            userId,
            mes: dados.mes,
            ano: dados.ano,
          })
        )
      )

      const failed = results.filter((result) => result.status === "rejected")
      if (failed.length > 0) {
        throw new Error(`${failed.length} selo(s) não foram criados.`)
      }
    },

    onSuccess: () => {
      toast.success("Selos criados com sucesso!")
      onClose()
    },

    onError: () => {
      toast.error("Erro ao criar selo")
    },
  })

  function toggleUsuario(id: string) {
    setUsuariosSelecionados((prev) =>
      prev.includes(id) ? prev.filter((userId) => userId !== id) : [...prev, id]
    )
  }

  function handleCriarSelo(dados: z.infer<typeof criarSeloSchema>) {
    criarSeloMutation.mutate(dados)
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>Criar Selos</DialogHeader>

        {/* SELEÇÃO DE USUÁRIOS */}
        <div className="w-full mb-4 space-y-2">
          <label className="text-sm font-medium">Selecionar usuários</label>
          <div className="max-h-[240px] overflow-auto border rounded-md p-2">
            {user.length === 0 ? (
              <div className="text-sm text-muted-foreground p-2">
                Nenhum usuário disponível.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {user.map((u) => (
                  <label
                    key={u.id}
                    className="flex items-center gap-3 p-2 rounded hover:bg-muted cursor-pointer"
                  >
                    <Checkbox
                      checked={usuariosSelecionados.includes(u.id)}
                      onCheckedChange={() => toggleUsuario(u.id)}
                      disabled={criarSeloMutation.isPending}
                    />
                    <span className="text-sm font-medium">{u.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* FORM */}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleCriarSelo)}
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
              className="col-span-2"
              disabled={criarSeloMutation.isPending || usuariosSelecionados.length === 0}
            >
              {criarSeloMutation.isPending
                ? "Criando..."
                : `Criar selos (${usuariosSelecionados.length})`}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
