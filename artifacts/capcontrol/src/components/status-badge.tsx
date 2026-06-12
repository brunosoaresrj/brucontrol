import { Badge } from "@/components/ui/badge";

type StatusType = "em_estoque" | "em_uso" | "danificado" | "vago" | "em_utilizacao";

export function StatusBadge({ status }: { status: string }) {
  const s = status as StatusType;
  
  if (s === "em_estoque") return <Badge className="bg-amber-500 hover:bg-amber-600 text-white">Em Estoque</Badge>;
  if (s === "em_uso") return <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white">Em Uso</Badge>;
  if (s === "danificado") return <Badge className="bg-red-500 hover:bg-red-600 text-white">Danificado</Badge>;
  if (s === "vago") return <Badge className="bg-gray-500 hover:bg-gray-600 text-white">Vago</Badge>;
  if (s === "em_utilizacao") return <Badge className="bg-blue-500 hover:bg-blue-600 text-white">Em Utilização</Badge>;
  
  return <Badge variant="outline">{status}</Badge>;
}
