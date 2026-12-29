import { FormEvent, useRef, useState } from "react";

import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
} from "lucide-react";

import { toast } from "sonner";

import { useLocation } from "wouter";

import { SocialAuthButtons } from "@/components/SocialAuthButtons";

import HomstegLogo from "@/components/HomstegLogo";

import { authClient } from "@/lib/auth-client";

/*
 * Mensagem clara para os erros de registo mais comuns.
 * O servidor (Better Auth) devolve códigos; traduzimos
 * para português simples.
 */
function getSignUpErrorMessage(error: {
  code?: string;
  message?: string;
}): string {
  const code = (error.code ?? "").toUpperCase();

  const message = (error.message ?? "").toLowerCase();

  if (
    code.includes("USER_ALREADY_EXISTS") ||
    message.includes("already exists") ||
    message.includes("user already")
  ) {
    return "Este email já está registado. Entra na tua conta.";
  }

  if (
    code.includes("PASSWORD_TOO_SHORT") ||
    message.includes("too short") ||
    message.includes("at least 8")
  ) {
    return "A palavra-passe deve ter pelo menos 8 caracteres.";
  }

  if (
    code.includes("INVALID_EMAIL") ||
    message.includes("invalid email")
  ) {
    return "Introduz um email válido.";
  }

  if (code.includes("PASSWORD_TOO_LONG")) {
    return "A palavra-passe é demasiado longa.";
  }

  return (
    error.message || "Não foi possível criar a conta."
  );
}

function getUnexpectedErrorMessage(
  error: unknown,
): string {
  if (
    error &&
    typeof error === "object" &&
    "error" in error
  ) {
    const responseError = (
      error as {
        error?: { message?: string };
      }
    ).error;

    if (responseError?.message) {
      return responseError.message;
    }
  }

  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message?: unknown }).message ===
      "string"
  ) {
    return (error as { message: string }).message;
  }

  return "Ocorreu um erro. Tenta novamente.";
}

export default function CreateAccount() {
  const [, setLocation] = useLocation();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [acceptedTerms, setAcceptedTerms] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const isSubmittingRef = useRef(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      isSubmittingRef.current ||
      isLoading
    ) {
      return;
    }

    const cleanEmail =
      email.trim().toLowerCase();

    if (!cleanEmail) {
      toast.error("Introduz o teu email.");
      return;
    }

    if (!password) {
      toast.error(
        "Introduz uma palavra-passe.",
      );
      return;
    }

    if (password.length < 8) {
      toast.error(
        "A palavra-passe deve ter pelo menos 8 caracteres.",
      );
      return;
    }

    if (password !== confirmPassword) {
      toast.error(
        "As palavras-passe não coincidem.",
      );
      return;
    }

    if (!acceptedTerms) {
      toast.error(
        "Aceita os termos e condições para continuar.",
      );
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);

    try {
      const generatedName =
        cleanEmail.split("@")[0] ||
        "Utilizador";

      /*
       * Cria a conta e inicia a sessão no mesmo passo.
       * Não existe código de verificação por email:
       * o email fica confirmado pelo servidor.
       */
      const result =
        await authClient.signUp.email({
          email: cleanEmail,
          password,
          name: generatedName,
        });

      if (result.error) {
        console.error(
          "[CreateAccount] Better Auth error:",
          result.error,
        );

        toast.error(
          getSignUpErrorMessage(result.error),
        );

        return;
      }

      sessionStorage.removeItem(
        "homsteg_business_types",
      );

      sessionStorage.removeItem(
        "homsteg_store_data",
      );

      toast.success(
        "Conta criada com sucesso! Já estás dentro.",
      );

      window.location.assign(
        "/criar-loja/negocio",
      );
    } catch (error: unknown) {
      console.error(
        "[CreateAccount] Unexpected error:",
        error,
      );

      toast.error(
        getUnexpectedErrorMessage(error),
      );
    } finally {
      setIsLoading(false);
      isSubmittingRef.current = false;
    }
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl overflow-hidden">
        {/* Decoração discreta */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/4 top-[-180px] h-[420px] w-[420px] rounded-full bg-slate-100/80 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[-220px] right-[-100px] h-[360px] w-[360px] rounded-full bg-slate-100/60 blur-3xl"
        />

        {/* Painel esquerdo */}
        <div className="relative hidden flex-1 items-center px-12 lg:flex xl:px-20">
          <div className="relative z-10 max-w-lg">
            <div className="mb-10">
              <HomstegLogo size={58} />
            </div>

            <div className="mb-5 inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500 shadow-sm">
              Começa gratuitamente
            </div>

            <h2 className="text-5xl font-black leading-[1.02] tracking-[-0.05em] text-black xl:text-6xl">
              Cria a tua
              <br />
              loja online.
            </h2>

            <p className="mt-7 max-w-md text-[17px] leading-8 text-slate-500">
              Cria a tua conta e começa a
              configurar a tua loja no HOMSTEG.
              Sem mensalidade e sem complicação.
            </p>

            <div className="mt-10 flex flex-wrap gap-3">
              <div className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm">
                100% grátis
              </div>

              <div className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm">
                Sem mensalidade
              </div>

              <div className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm">
                Sem cartão
              </div>
            </div>
          </div>
        </div>

        {/* Área do formulário */}
        <div className="relative z-10 flex w-full items-center justify-center px-5 py-8 sm:px-8 lg:w-[540px]">
          <div className="w-full max-w-md">
            {/* Logo mobile */}
            <div className="mb-8 lg:hidden">
              <HomstegLogo size={48} />
            </div>

            <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_20px_70px_rgba(15,23,42,0.08)]">
              <div className="h-1.5 w-full bg-black" />

              <div className="p-6 sm:p-8">
                <div className="mb-8">
                  <h1 className="text-3xl font-black tracking-[-0.04em] text-black">
                    Cria a tua conta
                  </h1>

                  <p className="mt-3 text-sm leading-6 text-slate-500">
                    Cria a tua conta com email e
                    palavra-passe. Entras logo, sem
                    código de verificação.
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="space-y-5"
                >
                  {/* Email */}
                  <div>
                    <label className="mb-2.5 block text-[13px] font-bold text-slate-900">
                      Email
                    </label>

                    <div className="group relative">
                      <Mail className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-black" />

                      <input
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) =>
                          setEmail(
                            event.target.value,
                          )
                        }
                        placeholder="teu@email.com"
                        required
                        disabled={isLoading}
                        className="h-[54px] w-full rounded-2xl border border-slate-200 bg-slate-50/80 pl-12 pr-4 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04] disabled:cursor-not-allowed disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="mb-2.5 block text-[13px] font-bold text-slate-900">
                      Palavra-passe
                    </label>

                    <div className="group relative">
                      <Lock className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-black" />

                      <input
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) =>
                          setPassword(
                            event.target.value,
                          )
                        }
                        placeholder="Mínimo de 8 caracteres"
                        required
                        disabled={isLoading}
                        className="h-[54px] w-full rounded-2xl border border-slate-200 bg-slate-50/80 pl-12 pr-14 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04] disabled:cursor-not-allowed disabled:opacity-60"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword(
                            (current) => !current,
                          )
                        }
                        disabled={isLoading}
                        className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-black disabled:cursor-not-allowed"
                        aria-label={
                          showPassword
                            ? "Ocultar palavra-passe"
                            : "Mostrar palavra-passe"
                        }
                      >
                        {showPassword ? (
                          <EyeOff className="h-[18px] w-[18px]" />
                        ) : (
                          <Eye className="h-[18px] w-[18px]" />
                        )}
                      </button>
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                      A palavra-passe deve ter pelo
                      menos 8 caracteres.
                    </p>
                  </div>

                  {/* Confirmar password */}
                  <div>
                    <label className="mb-2.5 block text-[13px] font-bold text-slate-900">
                      Confirmar palavra-passe
                    </label>

                    <div className="group relative">
                      <Lock className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-black" />

                      <input
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(
                            event.target.value,
                          )
                        }
                        placeholder="Repete a palavra-passe"
                        required
                        disabled={isLoading}
                        className="h-[54px] w-full rounded-2xl border border-slate-200 bg-slate-50/80 pl-12 pr-14 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04] disabled:cursor-not-allowed disabled:opacity-60"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(
                            (current) => !current,
                          )
                        }
                        disabled={isLoading}
                        className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-black disabled:cursor-not-allowed"
                        aria-label={
                          showConfirmPassword
                            ? "Ocultar confirmação"
                            : "Mostrar confirmação"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-[18px] w-[18px]" />
                        ) : (
                          <Eye className="h-[18px] w-[18px]" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Termos */}
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-transparent p-1">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(event) =>
                        setAcceptedTerms(
                          event.target.checked,
                        )
                      }
                      disabled={isLoading}
                      className="mt-1 h-4 w-4 rounded border-slate-300 bg-white accent-black"
                    />

                    <span className="text-[13px] leading-6 text-slate-500">
                      Aceito os termos e condições e
                      a política de privacidade do
                      HOMSTEG.
                    </span>
                  </label>

                  {/* Criar conta */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="group flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-black px-5 text-[14px] font-bold text-white shadow-lg shadow-black/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-xl hover:shadow-black/15 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLoading
                      ? "A criar conta..."
                      : "Criar conta"}

                    {!isLoading && (
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    )}
                  </button>
                </form>

                {/* Login social */}
                <div className="mt-6">
                  <SocialAuthButtons />
                </div>

                {/* Login */}
                <div className="mt-7 border-t border-slate-100 pt-6 text-center">
                  <p className="text-[13px] text-slate-500">
                    Já tens uma conta?{" "}
                    <button
                      type="button"
                      onClick={() =>
                        setLocation("/login")
                      }
                      className="font-bold text-black transition hover:text-slate-600"
                    >
                      Entrar
                    </button>
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLocation("/")}
              className="mx-auto mt-6 flex items-center gap-1.5 text-[13px] font-medium text-slate-400 transition hover:text-black"
            >
              <span>←</span>
              <span>Voltar para a HOMSTEG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}