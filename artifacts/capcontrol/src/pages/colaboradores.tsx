import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import {
  useListHolders, getListHoldersQueryKey,
  useCreateHolder, useUpdateHolder, useDeleteHolder
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Edit, Trash, Plus } from "lucide-react";
import { Holder } from "@workspace/api-client-react";

function applyPhoneMask(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2");
  }
  return digits
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2");
}

const CATEGORIES = ["Executivo", "Diretor", "Padrao"] as const;
type Category = typeof CATEGORIES[number];

const holderSchema = z.object({
  name: z.string().min(1, "Nome e obrigatorio"),
  category: z.enum(CATEGORIES),
  cargo: z.string().optional(),
  email: z.string().optional(),
  area: z.string().optional(),
  celular: z.string().optional(),
});

type FormValues = z.infer<typeof holderSchema>;

export default function Colaboradores() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHolder, setEditingHolder] = useState<Holder | null>(null);
  const [search, setSearch] = useState("");

  const { data: holders, isLoading } = useListHolders({
    query: { queryKey: getListHoldersQueryKey() }
  });

  const createMut = useCreateHolder();
  const updateMut = useUpdateHolder();
  const deleteMut = useDeleteHolder();

  const form = useForm<FormValues>({
    resolver: zodResolver(holderSchema),
    defaultValues: { name: "", category: "Padrao", cargo: "", email: "", area: "", celular: "" },
  });

  const handleOpenModal = (holder?: Holder) => {
    if (holder) {
      setEditingHolder(holder);
      form.reset({
        name: holder.name,
        category: holder.category as Category,
        cargo: holder.cargo ?? "",
        email: holder.email ?? "",
        area: holder.area ?? "",
        celular: holder.celular ?? "",
      });
    } else {
      setEditingHolder(null);
      form.reset({ name: "", category: "Padrao", cargo: "", email: "", area: "", celular: "" });
    }
    setModalOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    const payload = {
      ...values,
      cargo: values.cargo || undefined,
      email: values.email || undefined,
      area: values.area || undefined,
      celular: values.celular || undefined,
    };

    if (editingHolder) {
      updateMut.mutate({ id: editingHolder.id, data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListHoldersQueryKey() });
          setModalOpen(false);
        }
      });
    } else {
      createMut.mutate({ data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListHoldersQueryKey() });
          setModalOpen(false);
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir este colaborador?")) {
      deleteMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListHoldersQueryKey() });
        }
      });
    }
  };

  const filtered = holders?.filter((h) =>
    !search ||
    h.name.toLowerCase().includes(search.toLowerCase()) ||
    (h.cargo ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (h.area ?? "").toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <div className="p-8">Carregando...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <h1 className="text-3xl font-bold tracking-tight">Colaboradores</h1>
        <div className="flex gap-2 flex-1 justify-end items-center min-w-0">
          <Input
            placeholder="Buscar por nome, cargo ou area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
          {isAdmin && (
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenModal()}>
                  <Plus className="mr-2 h-4 w-4" /> Adicionar
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>{editingHolder ? "Editar Colaborador" : "Novo Colaborador"}</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="name" render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>Nome *</FormLabel>
                          <FormControl><Input {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="category" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Categoria *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue placeholder="Categoria" /></SelectTrigger></FormControl>
                            <SelectContent>
                              <SelectItem value="Padrao">Padrao</SelectItem>
                              <SelectItem value="Executivo">Executivo</SelectItem>
                              <SelectItem value="Diretor">Diretor</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="cargo" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cargo</FormLabel>
                          <FormControl><Input {...field} placeholder="Ex: Analista de TI" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="area" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Area</FormLabel>
                          <FormControl><Input {...field} placeholder="Ex: Tecnologia" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="email" render={({ field }) => (
                        <FormItem>
                          <FormLabel>E-mail</FormLabel>
                          <FormControl><Input {...field} type="email" placeholder="nome@empresa.com" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="celular" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Celular</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="(11) 99999-9999"
                              value={field.value ?? ""}
                              onChange={(e) => field.onChange(applyPhoneMask(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                      Salvar
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Cargo</TableHead>
              <TableHead>Area</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Celular</TableHead>
              {isAdmin && <TableHead className="text-right">Acoes</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {!filtered?.length ? (
              <TableRow>
                <TableCell colSpan={isAdmin ? 6 : 5} className="text-center h-24 text-muted-foreground">
                  Nenhum colaborador encontrado.
                </TableCell>
              </TableRow>
            ) : filtered.map((holder) => (
              <TableRow key={holder.id}>
                <TableCell className="font-medium">{holder.name}</TableCell>
                <TableCell className="text-muted-foreground">{holder.cargo ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground">{holder.area ?? "—"}</TableCell>
                <TableCell>{holder.category}</TableCell>
                <TableCell className="text-muted-foreground">{holder.celular ?? "—"}</TableCell>
                {isAdmin && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenModal(holder)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost" size="icon"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleDelete(holder.id)}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
