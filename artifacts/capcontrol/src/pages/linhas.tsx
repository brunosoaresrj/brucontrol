import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { StatusBadge } from "@/components/status-badge";
import { 
  useListLines, getListLinesQueryKey,
  useCreateLine, useUpdateLine, useDeleteLine,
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
import { LineStatus, LineSimType, LineInputSimType, LineInputStatus, Line } from "@workspace/api-client-react";

const lineSchema = z.object({
  phoneNumber: z.string().min(1, "Número é obrigatório"),
  iccid: z.string().min(1, "ICCID é obrigatório"),
  simType: z.nativeEnum(LineInputSimType),
  carrier: z.string().min(1, "Operadora é obrigatória"),
  status: z.nativeEnum(LineInputStatus),
  holderId: z.number().nullable().optional(),
});

type FormValues = z.infer<typeof lineSchema>;

export default function Linhas() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLine, setEditingLine] = useState<Line | null>(null);

  const { data: lines, isLoading } = useListLines({
    query: { queryKey: getListLinesQueryKey() }
  });

  const { data: holders } = useListHolders({ query: { queryKey: getListHoldersQueryKey() } });

  const createMut = useCreateLine();
  const updateMut = useUpdateLine();
  const deleteMut = useDeleteLine();

  const form = useForm<FormValues>({
    resolver: zodResolver(lineSchema),
    defaultValues: {
      phoneNumber: "",
      iccid: "",
      simType: LineInputSimType.SIM,
      carrier: "",
      status: LineInputStatus.vago,
      holderId: null,
    }
  });

  const handleOpenModal = (line?: Line) => {
    if (line) {
      setEditingLine(line);
      form.reset({
        phoneNumber: line.phoneNumber,
        iccid: line.iccid,
        simType: line.simType as LineInputSimType,
        carrier: line.carrier,
        status: (line.status as LineInputStatus) || LineInputStatus.vago,
        holderId: line.holderId || null,
      });
    } else {
      setEditingLine(null);
      form.reset({
        phoneNumber: "",
        iccid: "",
        simType: LineInputSimType.SIM,
        carrier: "",
        status: LineInputStatus.vago,
        holderId: null,
      });
    }
    setModalOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    if (editingLine) {
      updateMut.mutate({ id: editingLine.id, data: values }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListLinesQueryKey() });
          setModalOpen(false);
        }
      });
    } else {
      createMut.mutate({ data: values }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListLinesQueryKey() });
          setModalOpen(false);
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir esta linha?")) {
      deleteMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListLinesQueryKey() });
        }
      });
    }
  };

  if (isLoading) return <div className="p-8">Carregando...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Linhas</h1>
        {isAdmin && (
          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenModal()}>
                <Plus className="mr-2 h-4 w-4" /> Adicionar
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingLine ? "Editar Linha" : "Nova Linha"}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                    <FormItem><FormLabel>Número</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="iccid" render={({ field }) => (
                    <FormItem><FormLabel>ICCID</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="simType" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Selecione o tipo" /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value={LineInputSimType.SIM}>Físico (SIM)</SelectItem>
                            <SelectItem value={LineInputSimType.eSIM}>eSIM</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="carrier" render={({ field }) => (
                      <FormItem><FormLabel>Operadora</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecione o status" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value={LineInputStatus.vago}>Vago</SelectItem>
                          <SelectItem value={LineInputStatus.em_utilizacao}>Em Utilização</SelectItem>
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

      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Número</TableHead>
              <TableHead>ICCID</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Operadora</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Responsável</TableHead>
              {isAdmin && <TableHead className="text-right">Ações</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {lines?.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center h-24 text-muted-foreground">Nenhuma linha encontrada.</TableCell></TableRow>
            ) : lines?.map((line) => (
              <TableRow key={line.id}>
                <TableCell className="font-medium">{line.phoneNumber}</TableCell>
                <TableCell>{line.iccid}</TableCell>
                <TableCell>{line.simType}</TableCell>
                <TableCell>{line.carrier}</TableCell>
                <TableCell><StatusBadge status={line.status} /></TableCell>
                <TableCell>{line.holderName || "-"}</TableCell>
                {isAdmin && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenModal(line)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(line.id)}><Trash className="h-4 w-4" /></Button>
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
