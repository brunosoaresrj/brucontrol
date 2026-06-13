import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { User, Lock, AlertCircle } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "A senha é obrigatória"),
});

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const loginMutation = useLogin();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = (values: z.infer<typeof loginSchema>) => {
    setError("");
    loginMutation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          login(data.token, data.user);
        },
        onError: () => {
          setError("Credenciais inválidas. Verifique seu email e senha.");
        },
      }
    );
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#c8cdd2] p-4">
      {/* System title above the card */}
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#2d3a4a] drop-shadow">
          Brumanange.TI
        </h1>
        <p className="text-sm text-[#4a5a6a] mt-1">Sistema de Gestão de Ativos de TI</p>
      </div>

      {/* Outer white frame */}
      <div className="rounded-sm shadow-2xl p-3 bg-white" style={{ width: 340 }}>
        {/* Dark blue inner panel */}
        <div
          className="rounded-sm overflow-hidden relative"
          style={{ background: "linear-gradient(175deg, #4a6070 0%, #2d3e50 40%, #1e2d3d 100%)" }}
        >
          {/* Glass sheen at top */}
          <div
            className="absolute top-0 left-0 right-0 h-24 pointer-events-none"
            style={{
              background:
                "linear-gradient(170deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 60%, transparent 100%)",
            }}
          />

          <div className="relative z-10 px-8 pt-10 pb-8 space-y-4">
            {/* Error message */}
            {error && (
              <div className="flex items-center gap-2 bg-red-500/20 border border-red-400/40 rounded px-3 py-2 text-red-200 text-xs">
                <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Email field */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <User className="h-4 w-4 text-[#8fa8bc]" />
                </div>
                <input
                  type="email"
                  placeholder="Email"
                  autoComplete="username"
                  {...form.register("email")}
                  className="w-full pl-9 pr-4 py-2.5 rounded text-sm text-white placeholder-[#7a9ab0] outline-none focus:ring-1 focus:ring-[#6a9ab8] border-0"
                  style={{ background: "rgba(20, 35, 50, 0.7)" }}
                />
                {form.formState.errors.email && (
                  <p className="text-red-300 text-xs mt-1 pl-1">{form.formState.errors.email.message}</p>
                )}
              </div>

              {/* Password field */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Lock className="h-4 w-4 text-[#8fa8bc]" />
                </div>
                <input
                  type="password"
                  placeholder="Senha"
                  autoComplete="current-password"
                  {...form.register("password")}
                  className="w-full pl-9 pr-4 py-2.5 rounded text-sm text-white placeholder-[#7a9ab0] outline-none focus:ring-1 focus:ring-[#6a9ab8] border-0"
                  style={{ background: "rgba(20, 35, 50, 0.7)" }}
                />
                {form.formState.errors.password && (
                  <p className="text-red-300 text-xs mt-1 pl-1">{form.formState.errors.password.message}</p>
                )}
              </div>

              {/* Remember me + Forgot password */}
              <div className="flex items-center justify-between text-xs text-[#8fa8bc]">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 accent-[#6a9ab8] cursor-pointer"
                  />
                  Lembrar-me
                </label>
                <span className="italic cursor-default opacity-60">Esqueceu a senha?</span>
              </div>

              {/* Login button */}
              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="w-full py-2.5 rounded text-sm font-semibold tracking-widest uppercase transition-all disabled:opacity-60"
                style={{
                  background: "linear-gradient(180deg, #f0f4f8 0%, #d8e2ec 100%)",
                  color: "#2d3e50",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                }}
              >
                {loginMutation.isPending ? "Entrando..." : "Login"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
