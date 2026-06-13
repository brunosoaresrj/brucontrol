import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin, useForgotPassword } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { User, Lock, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Email invalido"),
  password: z.string().min(1, "A senha e obrigatoria"),
});

const forgotSchema = z.object({
  email: z.string().email("Email invalido"),
});

type LoginValues = z.infer<typeof loginSchema>;
type ForgotValues = z.infer<typeof forgotSchema>;

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [forgotSent, setForgotSent] = useState(false);

  const loginMutation = useLogin();
  const forgotMutation = useForgotPassword();

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const forgotForm = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  const onLoginSubmit = (values: LoginValues) => {
    setError("");
    loginMutation.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          login(data.token, data.user);
        },
        onError: () => {
          setError("Credenciais invalidas. Verifique seu email e senha.");
        },
      }
    );
  };

  const onForgotSubmit = (values: ForgotValues) => {
    setError("");
    forgotMutation.mutate(
      { data: values },
      {
        onSuccess: () => {
          setForgotSent(true);
        },
        onError: () => {
          setError("Nao foi possivel processar a solicitacao. Tente novamente.");
        },
      }
    );
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#c8cdd2] p-4">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#2d3a4a] drop-shadow">
          BRUCONTROL
        </h1>
        <p className="text-sm text-[#4a5a6a] mt-1">Sistema de Gestao de Ativos de TI</p>
      </div>

      <div className="rounded-sm shadow-2xl p-3 bg-white" style={{ width: 340 }}>
        <div
          className="rounded-sm overflow-hidden relative"
          style={{ background: "linear-gradient(175deg, #4a6070 0%, #2d3e50 40%, #1e2d3d 100%)" }}
        >
          <div
            className="absolute top-0 left-0 right-0 h-24 pointer-events-none"
            style={{
              background: "linear-gradient(170deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 60%, transparent 100%)",
            }}
          />

          <div className="relative z-10 px-8 pt-10 pb-8 space-y-4">

            {/* ─── LOGIN FORM ─── */}
            {mode === "login" && (
              <>
                {error && (
                  <div className="flex items-center gap-2 bg-red-500/20 border border-red-400/40 rounded px-3 py-2 text-red-200 text-xs">
                    <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <User className="h-4 w-4 text-[#8fa8bc]" />
                    </div>
                    <input
                      type="email"
                      placeholder="Email"
                      autoComplete="username"
                      {...loginForm.register("email")}
                      className="w-full pl-9 pr-4 py-2.5 rounded text-sm text-white placeholder-[#7a9ab0] outline-none focus:ring-1 focus:ring-[#6a9ab8] border-0"
                      style={{ background: "rgba(20, 35, 50, 0.7)" }}
                    />
                    {loginForm.formState.errors.email && (
                      <p className="text-red-300 text-xs mt-1 pl-1">{loginForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <Lock className="h-4 w-4 text-[#8fa8bc]" />
                    </div>
                    <input
                      type="password"
                      placeholder="Senha"
                      autoComplete="current-password"
                      {...loginForm.register("password")}
                      className="w-full pl-9 pr-4 py-2.5 rounded text-sm text-white placeholder-[#7a9ab0] outline-none focus:ring-1 focus:ring-[#6a9ab8] border-0"
                      style={{ background: "rgba(20, 35, 50, 0.7)" }}
                    />
                    {loginForm.formState.errors.password && (
                      <p className="text-red-300 text-xs mt-1 pl-1">{loginForm.formState.errors.password.message}</p>
                    )}
                  </div>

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
                    <button
                      type="button"
                      onClick={() => { setMode("forgot"); setError(""); forgotForm.reset(); setForgotSent(false); }}
                      className="italic hover:text-white transition-colors"
                    >
                      Esqueceu a senha?
                    </button>
                  </div>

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
              </>
            )}

            {/* ─── FORGOT PASSWORD ─── */}
            {mode === "forgot" && (
              <>
                <button
                  type="button"
                  onClick={() => { setMode("login"); setError(""); setForgotSent(false); }}
                  className="flex items-center gap-1 text-xs text-[#8fa8bc] hover:text-white transition-colors mb-2"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Voltar ao login
                </button>

                {forgotSent ? (
                  <div className="flex flex-col items-center gap-3 py-4">
                    <CheckCircle2 className="h-10 w-10 text-green-400" />
                    <p className="text-white text-sm text-center">
                      Se o e-mail existir no sistema, voce recebera uma senha temporaria em instantes.
                    </p>
                  </div>
                ) : (
                  <>
                    <p className="text-[#8fa8bc] text-xs mb-2">
                      Informe seu e-mail para receber uma senha temporaria.
                    </p>

                    {error && (
                      <div className="flex items-center gap-2 bg-red-500/20 border border-red-400/40 rounded px-3 py-2 text-red-200 text-xs">
                        <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <form onSubmit={forgotForm.handleSubmit(onForgotSubmit)} className="space-y-4">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <User className="h-4 w-4 text-[#8fa8bc]" />
                        </div>
                        <input
                          type="email"
                          placeholder="Seu e-mail"
                          {...forgotForm.register("email")}
                          className="w-full pl-9 pr-4 py-2.5 rounded text-sm text-white placeholder-[#7a9ab0] outline-none focus:ring-1 focus:ring-[#6a9ab8] border-0"
                          style={{ background: "rgba(20, 35, 50, 0.7)" }}
                        />
                        {forgotForm.formState.errors.email && (
                          <p className="text-red-300 text-xs mt-1 pl-1">{forgotForm.formState.errors.email.message}</p>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={forgotMutation.isPending}
                        className="w-full py-2.5 rounded text-sm font-semibold tracking-widest uppercase transition-all disabled:opacity-60"
                        style={{
                          background: "linear-gradient(180deg, #f0f4f8 0%, #d8e2ec 100%)",
                          color: "#2d3e50",
                          boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                        }}
                      >
                        {forgotMutation.isPending ? "Enviando..." : "Enviar"}
                      </button>
                    </form>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
