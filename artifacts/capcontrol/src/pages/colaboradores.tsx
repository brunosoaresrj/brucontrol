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
import { HolderCategory, HolderInputCategory, Holder } from "@workspace/api-client-react";

const holderSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  category: z.nativeEnum(HolderInputCategory),
});

type FormValues = z.infer<typeof holderSchema>;

export default function Colaboradores() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingHolder, setEditingHolder] = useState<Holder | null>(null);

  const { data: holders, isLoading } = useListHolders({
    query: { queryKey: getListHoldersQueryKey() }
  });

  const createMut = useCreateHolder();
  const updateMut = useUpdateHolder();
  const deleteMut = useDeleteHolder();

  const form = useForm<FormValues>({
    resolver: zodResolver(holderSchema),
    defaultValues: {
      name: "",
      category: HolderInputCategory.Padrao,
    }
  });

  const handleOpenModal = (holder?: Holder) => {
    if (holder) {
      setEditingHolder(holder);
      form.reset({
        name: holder.name,
        category: holder.category as HolderInputCategory,
      });
    } else {
      setEditingHolder(null);
      form.reset({
        name: "",
        category: HolderInputCategory.Padrao,
      });
    }
    setModalOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    if (editingHolder) {
      updateMut.mutate({ id: editingHolder.id, data: values }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListHoldersQueryKey() });
          setModalOpen(false);
        }
      });
    } else {
      createMut.mutate({ data: values }, {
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

  if (isLoading) return <div className="p-8">Carregando...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Colaboradores</h1>
        {isAdmin && (
          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenModal()}>
                <Plus className="mr-2 h-4 w-4" /> Adicionar
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingHolder ? "Editar Colaborador" : "Novo Colaborador"}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Nome</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="category" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Categoria</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecione a categoria" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value={HolderInputCategory.Padrao}>Padrão</SelectItem>
                          <SelectItem value={HolderInputCategory.Executivo}>Executivo</SelectItem>
                          <SelectItem value={HolderInputCategory.Diretor}>Diretor</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="submit" className="w-full" disabled={createMut.isPending || updateMut.isPending}>
                    Salvar
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Categoria</TableHead>
              {isAdmin && <TableHead className="text-right">Ações</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {holders?.length === 0 ? (
              <TableRow><TableCell colSpan={isAdmin ? 3 : 2} className="text-center h-24 text-muted-foreground">Nenhum colaborador encontrado.</TableCell></TableRow>
            ) : holders?.map((holder) => (
              <TableRow key={holder.id}>
                <TableCell className="font-medium">{holder.name}</TableCell>
                <TableCell>{holder.category}</TableCell>
                {isAdmin && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenModal(holder)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(holder.id)}><Trash className="h-4 w-4" /></Button>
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
