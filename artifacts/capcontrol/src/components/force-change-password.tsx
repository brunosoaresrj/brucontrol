import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useChangePassword } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";
import { Lock, AlertCircle, CheckCircle2 } from "lucide-react";

const schema = z.object({
  currentPassword: z.string().min(1, "Senha atual obrigatória"),
  newPassword: z.string().min(8, "Mínimo 8 caracteres"),
  confirmPassword: z.string().min(1, "Confirmação obrigatória"),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "As senhas não conferem",
  path: ["confirmPassword"],
});

type FormValues = z.infer<typeof schema>;

export function ForceChangePassword() {
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const mutation = useChangePassword();
  const queryClient = useQueryClient();

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = (values: FormValues) => {
    setError("");
    mutation.mutate(
      { data: { currentPassword: values.currentPassword, newPassword: values.newPassword } },
      {
        onSuccess: () => {
          setDone(true);
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        },
        onError: (err: any) => {
          setError(err?.response?.data?.error ?? "Erro ao alterar senha. Tente novamente.");
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="rounded-sm shadow-2xl p-3 bg-white w-full max-w-sm">
        <div
          className="rounded-sm overflow-hidden relative"
          style={{ background: "linear-gradient(175deg, #4a6070 0%, #2d3e50 40%, #1e2d3d 100%)" }}
        >
          <div
            className="absolute top-0 left-0 right-0 h-20 pointer-events-none"
            style={{ background: "linear-gradient(170deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 60%, transparent 100%)" }}
          />
          <div className="relative z-10 px-8 pt-8 pb-8 space-y-4">
            <div className="text-center mb-2">
              <p className="text-white font-bold text-lg">Alteração de Senha Obrigatória</p>
              <p className="text-[#8fa8bc] text-xs mt-1">Por segurança, defina uma nova senha para continuar.</p>
            </div>

            {done ? (
              <div className="flex flex-col items-center gap-3 py-4">
                <CheckCircle2 className="h-10 w-10 text-green-400" />
                <p className="text-white text-sm text-center">Senha alterada com sucesso!<br />Redirecionando...</p>
              </div>
            ) : (
              <>
                {error && (
                  <div className="flex items-center gap-2 bg-red-500/20 border border-red-400/40 rounded px-3 py-2 text-red-200 text-xs">
                    <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                  {(["currentPassword", "newPassword", "confirmPassword"] as const).map((name) => (
                    <div key={name} className="relative">
                      <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                        <Lock className="h-4 w-4 text-[#8fa8bc]" />
                      </div>
                      <input
                        type="password"
                        placeholder={
                          name === "currentPassword" ? "Senha atual" :
                          name === "newPassword" ? "Nova senha (mín. 8 caracteres)" :
                          "Confirmar nova senha"
                        }
                        {...form.register(name)}
                        className="w-full pl-9 pr-4 py-2.5 rounded text-sm text-white placeholder-[#7a9ab0] outline-none focus:ring-1 focus:ring-[#6a9ab8] border-0"
                        style={{ background: "rgba(20, 35, 50, 0.7)" }}
                      />
                      {form.formState.errors[name] && (
                        <p className="text-red-300 text-xs mt-1 pl-1">{form.formState.errors[name]?.message}</p>
                      )}
                    </div>
                  ))}

                  <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="w-full py-2.5 rounded text-sm font-semibold tracking-widest uppercase transition-all disabled:opacity-60 mt-2"
                    style={{
                      background: "linear-gradient(180deg, #f0f4f8 0%, #d8e2ec 100%)",
                      color: "#2d3e50",
                      boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                    }}
                  >
                    {mutation.isPending ? "Salvando..." : "Alterar Senha"}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
