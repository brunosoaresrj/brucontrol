import { useState } from "react";
import {
  useGetMyEquipment,
  useGetMyTickets, getGetMyTicketsQueryKey,
  useCreateTicket, getGetMyEquipmentQueryKey,
  useAddTicketMessage,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Laptop, Smartphone, CreditCard, Plus, MessageSquare } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  em_estoque: "bg-yellow-100 text-yellow-800",
  em_uso: "bg-green-100 text-green-800",
  danificado: "bg-red-100 text-red-800",
  vago: "bg-gray-100 text-gray-600",
  em_utilizacao: "bg-blue-100 text-blue-800",
  aberto: "bg-yellow-100 text-yellow-800",
  em_andamento: "bg-blue-100 text-blue-800",
  resolvido: "bg-green-100 text-green-800",
  fechado: "bg-gray-100 text-gray-600",
};

const STATUS_LABELS: Record<string, string> = {
  em_estoque: "Em Estoque",
  em_uso: "Em Uso",
  danificado: "Danificado",
  vago: "Vago",
  em_utilizacao: "Em Utilizacao",
  aberto: "Aberto",
  em_andamento: "Em Andamento",
  resolvido: "Resolvido",
  fechado: "Fechado",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[status] ?? "bg-gray-100 text-gray-600"}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

function NewTicketForm({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const createMut = useCreateTicket();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    createMut.mutate(
      { data: { title: title.trim(), description: description.trim() } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMyTicketsQueryKey() });
          onClose();
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-medium">Titulo *</label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ex: Notebook nao liga"
        />
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Descricao *</label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descreva o problema com detalhes..."
          rows={4}
        />
      </div>
      <Button type="submit" className="w-full" disabled={createMut.isPending || !title.trim() || !description.trim()}>
        {createMut.isPending ? "Enviando..." : "Abrir Chamado"}
      </Button>
    </form>
  );
}

function TicketMessages({ ticketId }: { ticketId: number }) {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const addMessage = useAddTicketMessage();

  const handleSend = () => {
    if (!message.trim()) return;
    addMessage.mutate(
      { id: ticketId, data: { message: message.trim() } },
      {
        onSuccess: () => {
          setMessage("");
          queryClient.invalidateQueries({ queryKey: getGetMyTicketsQueryKey() });
        },
      }
    );
  };

  return (
    <div className="flex gap-2 mt-2">
      <Input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Responder ao chamado..."
        className="text-sm"
      />
      <Button size="sm" onClick={handleSend} disabled={!message.trim() || addMessage.isPending}>
        Enviar
      </Button>
    </div>
  );
}

export default function Portal() {
  const { user } = useAuth();
  const [newTicketOpen, setNewTicketOpen] = useState(false);
  const [expandedTicket, setExpandedTicket] = useState<number | null>(null);

  const { data: equipment, isLoading: equipLoading } = useGetMyEquipment({
    query: { queryKey: getGetMyEquipmentQueryKey() }
  });

  const { data: tickets, isLoading: ticketsLoading } = useGetMyTickets({
    query: { queryKey: getGetMyTicketsQueryKey() }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meus Equipamentos</h1>
          {equipment?.holder && (
            <p className="text-muted-foreground mt-1">
              {equipment.holder.cargo ? `${equipment.holder.cargo} — ` : ""}
              {equipment.holder.area ?? ""}
            </p>
          )}
        </div>
        <Dialog open={newTicketOpen} onOpenChange={setNewTicketOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Abrir Chamado
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Chamado de Suporte</DialogTitle>
            </DialogHeader>
            <NewTicketForm onClose={() => setNewTicketOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="equipamentos">
        <TabsList>
          <TabsTrigger value="equipamentos">Equipamentos</TabsTrigger>
          <TabsTrigger value="chamados">Chamados</TabsTrigger>
        </TabsList>

        <TabsContent value="equipamentos" className="space-y-4 mt-4">
          {equipLoading && <div className="text-muted-foreground">Carregando...</div>}

          {!equipLoading && equipment && (
            <>
              {equipment.notebooks.length > 0 && (
                <div className="rounded-md border bg-card overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/30">
                    <Laptop className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-sm">Notebooks</span>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Modelo</TableHead>
                        <TableHead>Serial</TableHead>
                        <TableHead>Patrimonio</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {equipment.notebooks.map((n) => (
                        <TableRow key={n.id}>
                          <TableCell className="font-medium">{n.brand} {n.model}</TableCell>
                          <TableCell className="text-muted-foreground font-mono text-xs">{n.serialNumber}</TableCell>
                          <TableCell className="text-muted-foreground">{n.patrimony}</TableCell>
                          <TableCell><StatusBadge status={n.status ?? "em_uso"} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {equipment.devices.length > 0 && (
                <div className="rounded-md border bg-card overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/30">
                    <Smartphone className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-sm">Smartphones / Tablets</span>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Modelo</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Serial</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {equipment.devices.map((d) => (
                        <TableRow key={d.id}>
                          <TableCell className="font-medium">{d.brand} {d.model}</TableCell>
                          <TableCell className="capitalize text-muted-foreground">{d.type}</TableCell>
                          <TableCell className="text-muted-foreground font-mono text-xs">{d.serialNumber}</TableCell>
                          <TableCell><StatusBadge status={d.status ?? "em_uso"} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {equipment.lines.length > 0 && (
                <div className="rounded-md border bg-card overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/30">
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium text-sm">Linhas</span>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Numero</TableHead>
                        <TableHead>Operadora</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {equipment.lines.map((l) => (
                        <TableRow key={l.id}>
                          <TableCell className="font-medium">{l.phoneNumber}</TableCell>
                          <TableCell className="text-muted-foreground">{l.carrier}</TableCell>
                          <TableCell className="text-muted-foreground">{l.simType}</TableCell>
                          <TableCell><StatusBadge status={l.status} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {equipment.notebooks.length === 0 && equipment.devices.length === 0 && equipment.lines.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  Nenhum equipamento atribuido a voce.
                </div>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="chamados" className="mt-4 space-y-3">
          {ticketsLoading && <div className="text-muted-foreground">Carregando...</div>}
          {!ticketsLoading && tickets?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              Voce nao tem chamados abertos.
            </div>
          )}
          {tickets?.map((ticket) => (
            <div key={ticket.id} className="rounded-md border bg-card">
              <div
                className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => setExpandedTicket(expandedTicket === ticket.id ? null : ticket.id)}
              >
                <div>
                  <p className="font-medium text-sm">{ticket.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(ticket.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={ticket.status} />
                  {ticket.messages.length > 0 && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {ticket.messages.length}
                    </span>
                  )}
                </div>
              </div>

              {expandedTicket === ticket.id && (
                <div className="px-4 pb-4 space-y-3 border-t">
                  <p className="text-sm text-muted-foreground mt-3">{ticket.description}</p>

                  {ticket.messages.length > 0 && (
                    <div className="space-y-2">
                      {ticket.messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`rounded-md px-3 py-2 text-sm ${msg.fromSupport ? "bg-blue-50 border border-blue-100 ml-6" : "bg-gray-50 border border-gray-100 mr-6"}`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-medium text-xs text-muted-foreground">
                              {msg.fromSupport ? "Suporte" : "Voce"}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(msg.createdAt).toLocaleString("pt-BR")}
                            </span>
                          </div>
                          <p>{msg.message}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {ticket.status !== "fechado" && ticket.status !== "resolvido" && (
                    <TicketMessages ticketId={ticket.id} />
                  )}
                </div>
              )}
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
