import { useGetDashboardStats, getGetDashboardStatsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Laptop, Smartphone, CreditCard } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() }
  });

  if (isLoading) {
    return <div className="p-8">Carregando dashboard...</div>;
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Notebooks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notebooks</CardTitle>
            <Laptop className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.notebooks.total}</div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-muted-foreground text-center">
              <div className="bg-emerald-500/10 text-emerald-600 rounded p-1">
                {stats.notebooks.emUso} Uso
              </div>
              <div className="bg-amber-500/10 text-amber-600 rounded p-1">
                {stats.notebooks.emEstoque} Est.
              </div>
              <div className="bg-red-500/10 text-red-600 rounded p-1">
                {stats.notebooks.danificados} Dan.
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Devices */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Smartphones & Tablets</CardTitle>
            <Smartphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.devices.total}</div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs text-muted-foreground text-center">
              <div className="bg-emerald-500/10 text-emerald-600 rounded p-1">
                {stats.devices.emUso} Uso
              </div>
              <div className="bg-amber-500/10 text-amber-600 rounded p-1">
                {stats.devices.emEstoque} Est.
              </div>
              <div className="bg-red-500/10 text-red-600 rounded p-1">
                {stats.devices.danificados} Dan.
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lines */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Linhas</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.lines.total}</div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground text-center">
              <div className="bg-blue-500/10 text-blue-600 rounded p-1">
                {stats.lines.ativas} Ativas
              </div>
              <div className="bg-gray-500/10 text-gray-600 rounded p-1">
                {stats.lines.vagas} Vagas
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2">
        {/* Placeholder for recent equipment list or other widgets */}
        <Card>
          <CardHeader>
            <CardTitle>Avisos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">O sistema está operando normalmente.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
