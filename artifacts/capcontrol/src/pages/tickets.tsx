import { useState } from "react";
import {
  useListTickets, getListTicketsQueryKey,
  useGetTicket, getGetTicketQueryKey,
  useUpdateTicketStatus, useAddTicketMessage,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MessageSquare, ChevronRight } from "lucide-react";
import { Ticket } from "@workspace/api-client-react";

const STATUS_LABELS: Record<string, string> = {
  aberto: "Aberto",
  em_andamento: "Em Andamento",
  resolvido: "Resolvido",
  fechado: "Fechado",
};

const STATUS_COLORS: Record<string, string> = {
  aberto: "bg-yellow-100 text-yellow-800 border-yellow-200",
  em_andamento: "bg-blue-100 text-blue-800 border-blue-200",
  resolvido: "bg-green-100 text-green-800 border-green-200",
  fechado: "bg-gray-100 text-gray-600 border-gray-200",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${STATUS_COLORS[status] ?? "bg-gray-100 text-gray-600"}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

function TicketDetail({ ticketId, onClose }: { ticketId: number; onClose: () => void }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");

  const { data: ticket, isLoading } = useGetTicket(ticketId, {
    query: { queryKey: getGetTicketQueryKey(ticketId) }
  });

  const updateStatus = useUpdateTicketStatus();
  const addMessage = useAddTicketMessage();

  const handleStatusChange = (status: string) => {
    updateStatus.mutate(
      { id: ticketId, data: { status: status as any } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetTicketQueryKey(ticketId) });
          queryClient.invalidateQueries({ queryKey: getListTicketsQueryKey() });
        },
      }
    );
  };

  const handleSendMessage = () => {
    if (!message.trim()) return;
    addMessage.mutate(
      { id: ticketId, data: { message: message.trim() } },
      {
        onSuccess: () => {
          setMessage("");
          queryClient.invalidateQueries({ queryKey: getGetTicketQueryKey(ticketId) });
        },
      }
    );
  };

  if (isLoading || !ticket) {
    return <div className="p-8 text-center text-muted-foreground">Carregando...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-lg">{ticket.title}</h3>
          <p className="text-sm text-muted-foreground">Colaborador: {ticket.holderName ?? `#${ticket.holderId}`}</p>
        </div>
        <Select value={ticket.status} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="aberto">Aberto</SelectItem>
            <SelectItem value="em_andamento">Em Andamento</SelectItem>
            <SelectItem value="resolvido">Resolvido</SelectItem>
            <SelectItem value="fechado">Fechado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-muted/40 p-3 text-sm">
        {ticket.description}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Mensagens</p>
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {ticket.messages.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">Nenhuma mensagem ainda.</p>
          )}
          {ticket.messages.map((msg) => (
            <div
              key={msg.id}
              className={`rounded-md px-3 py-2 text-sm ${msg.fromSupport ? "bg-blue-50 border border-blue-100 ml-8" : "bg-gray-50 border border-gray-100 mr-8"}`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-medium text-xs">{msg.senderName}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(msg.createdAt).toLocaleString("pt-BR")}
                </span>
              </div>
              <p>{msg.message}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <Textarea
          placeholder="Escrever resposta..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={2}
          className="resize-none"
        />
        <Button
          onClick={handleSendMessage}
          disabled={!message.trim() || addMessage.isPending}
          className="self-end"
        >
          Enviar
        </Button>
      </div>
    </div>
  );
}

export default function Tickets() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("todos");

  const params = statusFilter !== "todos" ? { status: statusFilter as any } : undefined;

  const { data: tickets, isLoading } = useListTickets(params, {
    query: { queryKey: getListTicketsQueryKey(params) }
  });

  const filtered = tickets ?? [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <h1 className="text-3xl font-bold tracking-tight">Chamados</h1>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos</SelectItem>
            <SelectItem value="aberto">Aberto</SelectItem>
            <SelectItem value="em_andamento">Em Andamento</SelectItem>
            <SelectItem value="resolvido">Resolvido</SelectItem>
            <SelectItem value="fechado">Fechado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Titulo</TableHead>
              <TableHead>Colaborador</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Aberto em</TableHead>
              <TableHead className="text-right">Ver</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">Carregando...</TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">Nenhum chamado encontrado.</TableCell>
              </TableRow>
            ) : filtered.map((ticket) => (
              <TableRow key={ticket.id} className="cursor-pointer hover:bg-muted/40" onClick={() => setSelectedId(ticket.id)}>
                <TableCell className="font-medium">{ticket.title}</TableCell>
                <TableCell className="text-muted-foreground">{ticket.holderName ?? `#${ticket.holderId}`}</TableCell>
                <TableCell><StatusBadge status={ticket.status} /></TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {new Date(ticket.createdAt).toLocaleDateString("pt-BR")}
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon"><ChevronRight className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={selectedId !== null} onOpenChange={(open) => { if (!open) setSelectedId(null); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Detalhes do Chamado</DialogTitle>
          </DialogHeader>
          {selectedId !== null && (
            <TicketDetail ticketId={selectedId} onClose={() => setSelectedId(null)} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
