import { useEffect, useRef, useState } from "react";
import {
  CreditCard,
  Smartphone,
  Wallet,
  CheckCircle2,
  CircleAlert,
  Save,
} from "lucide-react";
import { toast } from "sonner";

import { trpc } from "@/lib/trpc";

type PaymentIcon = "mpesa" | "emola" | "cash";

function MethodIcon({ type }: { type: PaymentIcon }) {
  if (type === "mpesa" || type === "emola") {
    return <Smartphone className="h-5 w-5" />;
  }

  return <Wallet className="h-5 w-5" />;
}

function isPhoneValid(value: string) {
  return /^[0-9+\s-]{7,20}$/.test(value.trim());
}

export default function PaymentsPage({ storeId }: { storeId?: string }) {
  const utils = trpc.useUtils();

  const paymentsQuery = trpc.stores.payments.get.useQuery(
    { storeId: storeId ?? "" },
    { enabled: Boolean(storeId) },
  );

  const updatePayments = trpc.stores.payments.update.useMutation({
    onSuccess: async () => {
      toast.success("Métodos de pagamento guardados.");
      await Promise.all([
        utils.stores.payments.get.invalidate({ storeId: storeId ?? "" }),
        utils.stores.mine.invalidate(),
      ]);
    },
    onError: (error) => {
      toast.error(error.message || "Não foi possível guardar os pagamentos.");
    },
  });

  const [mpesaNumber, setMpesaNumber] = useState("");
  const [emolaNumber, setEmolaNumber] = useState("");
  const [mpesaActive, setMpesaActive] = useState(false);
  const [emolaActive, setEmolaActive] = useState(false);
  const [codActive, setCodActive] = useState(true);

  const mpesaInputRef = useRef<HTMLInputElement | null>(null);
  const emolaInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const data = paymentsQuery.data;
    if (!data) return;
    setMpesaNumber(data.mpesaNumber ?? "");
    setEmolaNumber(data.emolaNumber ?? "");
    setMpesaActive(Boolean(data.mpesaActive));
    setEmolaActive(Boolean(data.emolaActive));
    setCodActive(Boolean(data.codActive));
  }, [paymentsQuery.data]);

  const enabledMethods =
    (mpesaActive ? 1 : 0) + (emolaActive ? 1 : 0) + (codActive ? 1 : 0);

  function toggleMpesa() {
    if (!mpesaActive) {
      if (!isPhoneValid(mpesaNumber)) {
        toast.error("Introduz o número M-Pesa da loja antes de ativar.");
        mpesaInputRef.current?.focus();
        mpesaInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      setMpesaActive(true);
      return;
    }
    setMpesaActive(false);
  }

  function toggleEmola() {
    if (!emolaActive) {
      if (!isPhoneValid(emolaNumber)) {
        toast.error("Introduz o número e-Mola da loja antes de ativar.");
        emolaInputRef.current?.focus();
        emolaInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      setEmolaActive(true);
      return;
    }
    setEmolaActive(false);
  }

  function focusMpesa() {
    mpesaInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    mpesaInputRef.current?.focus();
  }

  function focusEmola() {
    emolaInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    emolaInputRef.current?.focus();
  }

  function handleSave() {
    if (!storeId) {
      toast.error("Seleciona uma loja para guardar os pagamentos.");
      return;
    }

    if (mpesaActive && !isPhoneValid(mpesaNumber)) {
      toast.error("Introduz um número M-Pesa válido da loja.");
      focusMpesa();
      return;
    }

    if (emolaActive && !isPhoneValid(emolaNumber)) {
      toast.error("Introduz um número e-Mola válido da loja.");
      focusEmola();
      return;
    }

    updatePayments.mutate({
      storeId,
      mpesaNumber: mpesaNumber.trim(),
      emolaNumber: emolaNumber.trim(),
      mpesaActive,
      emolaActive,
      codActive,
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-600">
            Checkout
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Pagamentos
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Configure como os seus clientes podem pagar pelas encomendas.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={!storeId || updatePayments.isPending}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {updatePayments.isPending ? "A guardar..." : "Guardar alterações"}
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Métodos disponíveis
            </span>

            <CreditCard className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-3 text-2xl font-semibold text-slate-950">3</div>

          <div className="mt-1 text-xs text-slate-400">
            M-Pesa, e-Mola e pagamento na entrega
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Métodos ativos
            </span>

            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>

          <div className="mt-3 text-2xl font-semibold text-slate-950">
            {enabledMethods}
          </div>

          <div className="mt-1 text-xs text-slate-400">
            Disponíveis no checkout
          </div>
        </div>

        <div className="col-span-2 rounded-2xl border border-slate-200 bg-white p-4 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Moeda da loja
            </span>

            <Wallet className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-3 text-2xl font-semibold text-slate-950">MZN</div>

          <div className="mt-1 text-xs text-slate-400">
            Metical moçambicano
          </div>
        </div>
      </div>

      {/* Notice */}
      <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
        <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

        <div>
          <h3 className="text-sm font-semibold text-amber-900">
            Só aparece no checkout o que estiver ativo aqui
          </h3>

          <p className="mt-1 text-xs leading-5 text-amber-800">
            Em M-Pesa e e-Mola, o cliente vê o número da loja e as instruções
            para enviar o valor e o comprovativo. Cartão bancário e PayPal só
            aparecem quando existir um gateway de pagamento ligado à loja.
          </p>
        </div>
      </div>

      {/* Payment methods */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">
            Métodos de pagamento
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Ative os métodos que deseja disponibilizar no checkout.
          </p>
        </div>

        <div className="space-y-3">
          {/* M-Pesa */}
          <div
            className={`rounded-2xl border bg-white p-4 transition ${
              mpesaActive ? "border-emerald-200" : "border-slate-200"
            }`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    mpesaActive
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  <MethodIcon type="mpesa" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      M-Pesa
                    </h3>

                    {mpesaActive && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Ativo
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    Receba pagamentos através do M-Pesa.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={focusMpesa}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-slate-900"
                >
                  Configurar método
                </button>

                <button
                  type="button"
                  onClick={toggleMpesa}
                  aria-label={
                    mpesaActive ? "Desativar M-Pesa" : "Ativar M-Pesa"
                  }
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    mpesaActive ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                      mpesaActive ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Número M-Pesa da loja

                <input
                  ref={mpesaInputRef}
                  value={mpesaNumber}
                  onChange={(event) => setMpesaNumber(event.target.value)}
                  placeholder="Ex: 84 123 4567"
                  type="tel"
                  className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <div className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                <p className="font-semibold text-slate-700">
                  Instruções para o cliente
                </p>
                <p className="mt-1">
                  {isPhoneValid(mpesaNumber)
                    ? `Envie o valor para ${mpesaNumber.trim()} e mande o comprovativo.`
                    : "Envie o valor para 84 xxx xxx e mande o comprovativo."}
                </p>
              </div>
            </div>
          </div>

          {/* e-Mola */}
          <div
            className={`rounded-2xl border bg-white p-4 transition ${
              emolaActive ? "border-emerald-200" : "border-slate-200"
            }`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    emolaActive
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  <MethodIcon type="emola" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      e-Mola
                    </h3>

                    {emolaActive && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Ativo
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    Receba pagamentos através do e-Mola.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={focusEmola}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-slate-900"
                >
                  Configurar método
                </button>

                <button
                  type="button"
                  onClick={toggleEmola}
                  aria-label={
                    emolaActive ? "Desativar e-Mola" : "Ativar e-Mola"
                  }
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    emolaActive ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                      emolaActive ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Número e-Mola da loja

                <input
                  ref={emolaInputRef}
                  value={emolaNumber}
                  onChange={(event) => setEmolaNumber(event.target.value)}
                  placeholder="Ex: 86 123 4567"
                  type="tel"
                  className="mt-2 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                />
              </label>

              <div className="rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-600">
                <p className="font-semibold text-slate-700">
                  Instruções para o cliente
                </p>
                <p className="mt-1">
                  {isPhoneValid(emolaNumber)
                    ? `Envie o valor para ${emolaNumber.trim()} e mande o comprovativo.`
                    : "Envie o valor para 86 xxx xxx e mande o comprovativo."}
                </p>
              </div>
            </div>
          </div>

          {/* Pagamento na entrega */}
          <div
            className={`rounded-2xl border bg-white p-4 transition ${
              codActive ? "border-emerald-200" : "border-slate-200"
            }`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    codActive
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  <MethodIcon type="cash" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Pagamento na entrega
                    </h3>

                    {codActive && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Ativo
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    O cliente paga quando recebe a encomenda.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCodActive((value) => !value)}
                aria-label={
                  codActive
                    ? "Desativar Pagamento na entrega"
                    : "Ativar Pagamento na entrega"
                }
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                  codActive ? "bg-emerald-500" : "bg-slate-300"
                }`}
              >
                <span
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                    codActive ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
