import { useGetExecutiveArea, getGetExecutiveAreaQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Laptop, Smartphone, CreditCard, Tablet } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";

export default function Executivos() {
  const { data: executives, isLoading } = useGetExecutiveArea({
    query: { queryKey: getGetExecutiveAreaQueryKey() }
  });

  if (isLoading) return <div className="p-8">Carregando...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Área Executiva</h1>

      {executives?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          Nenhum executivo ou diretor cadastrado.
        </div>
      )}

      <div className="grid gap-6">
        {executives?.map((exec) => (
          <Card key={exec.holder.id} className="overflow-hidden border-border shadow-sm">
            <CardHeader className="bg-muted/50 border-b pb-4">
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl">{exec.holder.name}</CardTitle>
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-2 py-1 bg-secondary rounded-md">
                  {exec.holder.category}
                </span>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x">
                
                {/* Notebooks Section */}
                <div className="p-6">
                  <h3 className="font-semibold mb-4 flex items-center text-sm text-muted-foreground uppercase tracking-wider">
                    <Laptop className="h-4 w-4 mr-2" /> Notebooks
                  </h3>
                  {(!exec.notebooks || exec.notebooks.length === 0) ? (
                    <p className="text-sm text-muted-foreground">Nenhum notebook associado.</p>
                  ) : (
                    <div className="space-y-4">
                      {exec.notebooks.map((nb) => (
                        <div key={nb.id} className="text-sm">
                          <div className="font-medium">{nb.brand} {nb.model}</div>
                          <div className="text-muted-foreground">SN: {nb.serialNumber} | Pat: {nb.patrimony}</div>
                          <div className="mt-1"><StatusBadge status={nb.status || ""} /></div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Devices Section */}
                <div className="p-6">
                  <h3 className="font-semibold mb-4 flex items-center text-sm text-muted-foreground uppercase tracking-wider">
                    <Smartphone className="h-4 w-4 mr-2" /> Dispositivos
                  </h3>
                  {(!exec.devices || exec.devices.length === 0) ? (
                    <p className="text-sm text-muted-foreground">Nenhum dispositivo associado.</p>
                  ) : (
                    <div className="space-y-4">
                      {exec.devices.map((dev) => (
                        <div key={dev.id} className="text-sm">
                          <div className="font-medium">{dev.type === 'tablet' ? <Tablet className="inline h-3 w-3 mr-1"/> : <Smartphone className="inline h-3 w-3 mr-1"/>} {dev.brand} {dev.model}</div>
                          <div className="text-muted-foreground">SN/IMEI: {dev.serialNumber} | {dev.capacity}</div>
                          {dev.lineNumber && <div className="text-muted-foreground">Linha: {dev.lineNumber}</div>}
                          <div className="mt-1"><StatusBadge status={dev.status || ""} /></div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Lines Section */}
                <div className="p-6">
                  <h3 className="font-semibold mb-4 flex items-center text-sm text-muted-foreground uppercase tracking-wider">
                    <CreditCard className="h-4 w-4 mr-2" /> Linhas
                  </h3>
                  {(!exec.lines || exec.lines.length === 0) ? (
                    <p className="text-sm text-muted-foreground">Nenhuma linha associada.</p>
                  ) : (
                    <div className="space-y-4">
                      {exec.lines.map((line) => (
                        <div key={line.id} className="text-sm">
                          <div className="font-medium">{line.phoneNumber} ({line.carrier})</div>
                          <div className="text-muted-foreground">ICCID: {line.iccid} | Tipo: {line.simType}</div>
                          <div className="mt-1"><StatusBadge status={line.status} /></div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
