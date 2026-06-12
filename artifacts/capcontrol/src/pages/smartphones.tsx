import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { StatusBadge } from "@/components/status-badge";
import { 
  useListDevices, getListDevicesQueryKey,
  useCreateDevice, useUpdateDevice, useDeleteDevice,
  useListHolders, getListHoldersQueryKey,
  useListLines, getListLinesQueryKey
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
import { DeviceStatus, DeviceType, DeviceInputType, DeviceInputStatus, Device } from "@workspace/api-client-react";

const deviceSchema = z.object({
  type: z.nativeEnum(DeviceInputType),
  brand: z.string().min(1, "Marca é obrigatória"),
  model: z.string().min(1, "Modelo é obrigatório"),
  capacity: z.string().min(1, "Capacidade é obrigatória"),
  serialNumber: z.string().min(1, "IMEI/Serial é obrigatório"),
  status: z.nativeEnum(DeviceInputStatus),
  holderId: z.number().nullable().optional(),
  lineId: z.number().nullable().optional(),
});

type FormValues = z.infer<typeof deviceSchema>;

export default function Smartphones() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);

  const { data: devices, isLoading } = useListDevices(
    { type: DeviceType.smartphone },
    { query: { queryKey: getListDevicesQueryKey({ type: DeviceType.smartphone }) } }
  );

  const { data: holders } = useListHolders({ query: { queryKey: getListHoldersQueryKey() } });
  const { data: lines } = useListLines({ query: { queryKey: getListLinesQueryKey() } });

  const createMut = useCreateDevice();
  const updateMut = useUpdateDevice();
  const deleteMut = useDeleteDevice();

  const form = useForm<FormValues>({
    resolver: zodResolver(deviceSchema),
    defaultValues: {
      type: DeviceInputType.smartphone,
      brand: "",
      model: "",
      capacity: "",
      serialNumber: "",
      status: DeviceInputStatus.em_estoque,
      holderId: null,
      lineId: null,
    }
  });

  const handleOpenModal = (device?: Device) => {
    if (device) {
      setEditingDevice(device);
      form.reset({
        type: DeviceInputType.smartphone,
        brand: device.brand,
        model: device.model,
        capacity: device.capacity,
        serialNumber: device.serialNumber,
        status: (device.status as DeviceInputStatus) || DeviceInputStatus.em_estoque,
        holderId: device.holderId || null,
        lineId: device.lineId || null,
      });
    } else {
      setEditingDevice(null);
      form.reset({
        type: DeviceInputType.smartphone,
        brand: "",
        model: "",
        capacity: "",
        serialNumber: "",
        status: DeviceInputStatus.em_estoque,
        holderId: null,
        lineId: null,
      });
    }
    setModalOpen(true);
  };

  const onSubmit = (values: FormValues) => {
    if (editingDevice) {
      updateMut.mutate({ id: editingDevice.id, data: values }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDevicesQueryKey({ type: DeviceType.smartphone }) });
          setModalOpen(false);
        }
      });
    } else {
      createMut.mutate({ data: values }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDevicesQueryKey({ type: DeviceType.smartphone }) });
          setModalOpen(false);
        }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja excluir este smartphone?")) {
      deleteMut.mutate({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListDevicesQueryKey({ type: DeviceType.smartphone }) });
        }
      });
    }
  };

  if (isLoading) return <div className="p-8">Carregando...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Smartphones</h1>
        {isAdmin && (
          <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenModal()}>
                <Plus className="mr-2 h-4 w-4" /> Adicionar
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingDevice ? "Editar Smartphone" : "Novo Smartphone"}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="brand" render={({ field }) => (
                      <FormItem><FormLabel>Marca</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="model" render={({ field }) => (
                      <FormItem><FormLabel>Modelo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="capacity" render={({ field }) => (
                    <FormItem><FormLabel>Capacidade (ex: 128GB)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="serialNumber" render={({ field }) => (
                    <FormItem><FormLabel>IMEI / Série</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecione o status" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value={DeviceInputStatus.em_estoque}>Em Estoque</SelectItem>
                          <SelectItem value={DeviceInputStatus.em_uso}>Em Uso</SelectItem>
                          <SelectItem value={DeviceInputStatus.danificado}>Danificado</SelectItem>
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
                  <FormField control={form.control} name="lineId" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Linha Vinculada (Opcional)</FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(val === "none" ? null : Number(val))} 
                        value={field.value?.toString() || "none"}
                      >
                        <FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="none">Nenhuma</SelectItem>
                          {lines?.map(l => (
                            <SelectItem key={l.id} value={l.id.toString()}>{l.phoneNumber} ({l.carrier})</SelectItem>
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
              <TableHead>Marca</TableHead>
              <TableHead>Modelo</TableHead>
              <TableHead>Capacidade</TableHead>
              <TableHead>IMEI/Serial</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Responsável</TableHead>
              <TableHead>Linha</TableHead>
              {isAdmin && <TableHead className="text-right">Ações</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {devices?.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="text-center h-24 text-muted-foreground">Nenhum smartphone encontrado.</TableCell></TableRow>
            ) : devices?.map((dev) => (
              <TableRow key={dev.id}>
                <TableCell className="font-medium">{dev.brand}</TableCell>
                <TableCell>{dev.model}</TableCell>
                <TableCell>{dev.capacity}</TableCell>
                <TableCell>{dev.serialNumber}</TableCell>
                <TableCell><StatusBadge status={dev.status || ""} /></TableCell>
                <TableCell>{dev.holderName || "-"}</TableCell>
                <TableCell>{dev.lineNumber || "-"}</TableCell>
                {isAdmin && (
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenModal(dev)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(dev.id)}><Trash className="h-4 w-4" /></Button>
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
