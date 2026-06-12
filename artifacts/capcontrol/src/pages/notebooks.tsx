import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { StatusBadge } from "@/components/status-badge";
import { 
  useListNotebooks, getListNotebooksQueryKey,
  useCreateNotebook, useUpdateNotebook, useDeleteNotebook,
  useListHolders, getListHoldersQueryKey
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
import { NotebookStatus, Notebook } from "@workspace/api-client-react";

const notebookSchema = z.object({
  brand: z.string().min(1, "Marca é obrigatória"),
  model: z.string().min(1, "Modelo é obrigatório"),
  serialNumber: z.string().min(1, "Número de série é obrigatório"),
  patrimony: z.string().min(1, "Patrimônio é obrigatório"),
  status: z.nativeEnum(NotebookStatus),
  holderId: z.number().nullable().optional(),
});

type FormValues = z.infer<typeof notebookSchema>;

export default function Notebooks() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNotebook, setEditingNotebook] = useState<Notebook | null>(null);

  const { data: notebooks, isLoading } = useListNotebooks({
    query: { queryKey: getListNotebooksQueryKey() }
  });

  const { data: holders } = useListHolders({
    query: { queryKey: getListHoldersQueryKey() }
  });

  const createMut = useCreateNotebook();
  const updateMut = useUpdateNotebook();
  const deleteMut = useDeleteNotebook();

  const form = useForm<FormValues>({
    resolver: zodResolver(notebookSchema),
    defaultValues: {
      brand: "",
      model: "",
      serialNumber: "",
      patrimony: "",
      status: NotebookStatus.em_estoque,
      holderId: null,
    }
  });

  const handleOpenModal = (notebook?: Notebook) => {
    if (notebook) {
      setEditingNotebook(notebook);
      form.reset({
        brand: notebook.brand,
        model: notebook.model,
        serialNumber: notebook.serialNumber,
        patrimony: notebook.patrimony,
        status: notebook.status || NotebookStatus.em_estoque,
        holderId: notebook.holderId || null,
      });
    } else {
      setEditingNotebook(null);
      form.reset({
        brand: "",
        model: "",
        serialNumber: "",
        patrimony: "",
        status: NotebookStatus.em_estoque,
        holderId: null,
      });
    }
    setModalOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    if (editingNotebook) {
      updateMut.mutate({ id: editingNotebook.id, data: values }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotebooksQueryKey() });
          setModalOpen(false);
        }
      });
    } else {
      createMut.mutate({ data: values }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotebooksQueryKey() });
          setModalOpen(false);
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir este notebook?")) {
      deleteMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotebooksQueryKey() });
        }
      });
    }
  };

  if (isLoading) return <div className="p-8">Carregando...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Notebooks</h1>
        {isAdmin && (
          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenModal()}>
                <Plus className="mr-2 h-4 w-4" /> Adicionar
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingNotebook ? "Editar Notebook" : "Novo Notebook"}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField control={form.control} name="brand" render={({ field }) => (
                    <FormItem><FormLabel>Marca</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="model" render={({ field }) => (
                    <FormItem><FormLabel>Modelo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="serialNumber" render={({ field }) => (
                    <FormItem><FormLabel>Série</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="patrimony" render={({ field }) => (
                    <FormItem><FormLabel>Patrimônio</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecione o status" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value={NotebookStatus.em_estoque}>Em Estoque</SelectItem>
                          <SelectItem value={NotebookStatus.em_uso}>Em Uso</SelectItem>
                          <SelectItem value={NotebookStatus.danificado}>Danificado</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="holderId" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Responsável (Opcional)</FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(val === "none" ? null : Number(val))} 
                        value={field.value?.toString() || "none"}
                      >
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="none">Nenhum</SelectItem>
                          {holders?.map(h => (
                            <SelectItem key={h.id} value={h.id.toString()}>{h.name}</SelectItem>
                          ))}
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

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Marca</TableHead>
              <TableHead>Modelo</TableHead>
              <TableHead>Serial</TableHead>
              <TableHead>Patrimônio</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Responsável</TableHead>
              {isAdmin && <TableHead className="text-right">Ações</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {notebooks?.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center h-24 text-muted-foreground">Nenhum notebook encontrado.</TableCell></TableRow>
            ) : notebooks?.map((nb) => (
              <TableRow key={nb.id}>
                <TableCell className="font-medium">{nb.brand}</TableCell>
                <TableCell>{nb.model}</TableCell>
                <TableCell>{nb.serialNumber}</TableCell>
                <TableCell>{nb.patrimony}</TableCell>
                <TableCell><StatusBadge status={nb.status || ""} /></TableCell>
                <TableCell>{nb.holderName || "-"}</TableCell>
                {isAdmin && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenModal(nb)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(nb.id)}><Trash className="h-4 w-4" /></Button>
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
