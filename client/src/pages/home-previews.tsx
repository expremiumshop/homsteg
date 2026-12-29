import { useEffect, useState, type ReactNode } from "react";
import HomstegLogo from "@/components/HomstegLogo";
import {
  ArrowRight,
  ArrowUpRight,
  LayoutDashboard,
  Package,
  Palette,
  ShoppingBag,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";

export function Button({
  children,
  onClick,
  variant = "primary",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "dark" | "ghost";
  className?: string;
}) {
  const styles = {
    primary:
      "bg-[#34483d] text-white hover:bg-[#26382f]",
    secondary:
      "bg-white text-slate-900 border border-slate-200 hover:bg-slate-50",
    dark:
      "bg-[#283b31] text-white hover:bg-[#26382f]",
    ghost:
      "bg-white/10 text-white hover:bg-white/15 border border-white/10",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ${styles[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

function ProductMini({
  image,
  name,
  price,
  badge,
}: {
  image: string;
  name: string;
  price: string;
  badge?: string;
}) {
  return (
    <div className="group rounded-2xl bg-white p-2 shadow-[0_10px_30px_rgba(15,23,42,.08)] transition-transform duration-300 hover:-translate-y-1">
      <div className="relative h-28 overflow-hidden rounded-xl bg-slate-100">
        <img
          src={image}
          alt={name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {badge && (
          <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[9px] font-bold text-slate-900 backdrop-blur">
            {badge}
          </span>
        )}
      </div>
      <div className="px-1.5 pb-1 pt-2">
        <p className="truncate text-[11px] font-semibold text-slate-900">
          {name}
        </p>
        <p className="mt-0.5 text-[11px] font-bold text-violet-600">{price}</p>
      </div>
    </div>
  );
}

/*
 * SHOWCASE DE HERO — vitrine editorial premium.
 *
 * Composição de revista: "folha" em papel osso sobre o
 * vídeo escuro do hero, coluna de texto com serifada
 * (Playfair Display), fotografia do produto a sangrar
 * com zoom lento, filete de progresso e índice de
 * cenas clicável. Sem portas, sem néon — apenas tinta,
 * espaço em branco e movimento subtil.
 *
 * Roda em loop (CSS + um único interval) e pausa ao
 * passar o rato por cima.
 */
const showcaseScenes = [
  {
    id: "fashion",
    kicker: "NOVA COLEÇÃO",
    title: "Estilo que acompanha",
    title2: "o teu ritmo",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=80",
    product: "Sneaker Urban",
    price: "MT 2.490",
    productImage:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "tech",
    kicker: "LANÇAMENTO",
    title: "Tecnologia que trabalha",
    title2: "por ti",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=700&q=80",
    product: "Watch Classic",
    price: "MT 3.890",
    productImage:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "coffee",
    kicker: "CAFÉS ESPECIAIS",
    title: "Sabores feitos à mão",
    title2: "com identidade",
    image:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80",
    product: "Blend da Casa",
    price: "MT 1.250",
    productImage:
      "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1000&q=85",
  },
] as const;

const SHOWCASE_INTERVAL_MS = 8000;

export function HeroShowcase() {
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;

    const timer = window.setInterval(
      () =>
        setScene(current => (current + 1) % showcaseScenes.length),
      SHOWCASE_INTERVAL_MS,
    );

    return () => window.clearInterval(timer);
  }, [paused]);

  const active = showcaseScenes[scene];
  const playState = paused ? "paused" : "running";

  return (
    <div className="relative mx-auto w-full min-w-0 max-w-[720px]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&display=swap');
        .hs-serif { font-family: 'Playfair Display', Georgia, 'Times New Roman', serif; }
        @keyframes hsKen { from { transform: scale(1.01); } to { transform: scale(1.09); } }
        @keyframes hsRise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes hsProgress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .hs-ken { animation: hsKen 9s ease-out both; }
        .hs-rise { animation: hsRise .85s cubic-bezier(.22,1,.36,1) both; }
        .hs-progress { transform-origin: left center; animation: hsProgress 8s linear both; }
        @media (prefers-reduced-motion: reduce) {
          .hs-ken, .hs-rise { animation: none !important; }
        }
      `}</style>

      {/* Halo discreto da folha sobre o vídeo */}
      <div className="absolute -inset-8 rounded-[44px] bg-white/[.06] blur-3xl" />

      <div
        className="relative overflow-hidden rounded-[26px] border border-white/10 bg-[#f6f3ec] shadow-[0_45px_120px_rgba(0,0,0,.5)]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* CABEÇALHO — marca + índice da edição */}
        <div className="flex items-center justify-between gap-4 px-5 pt-5 sm:px-7 sm:pt-6">
          <HomstegLogo size={22} className="text-[#283b31]" />
          <span className="text-[9px] font-bold uppercase tracking-[.3em] text-[#283b31]/45">
            Edição{" "}
            {String(scene + 1).padStart(2, "0")} /{" "}
            {String(showcaseScenes.length).padStart(2, "0")}
          </span>
        </div>

        {/* FILETE DE PROGRESSO — avança com a cena */}
        <div className="mx-5 mt-4 h-px bg-[#283b31]/12 sm:mx-7">
          <div
            key={`progress-${active.id}`}
            className="hs-progress h-px w-full bg-[#34483d]/70"
            style={{ animationPlayState: playState }}
          />
        </div>

        {/* CORPO — texto editorial + fotografia do produto */}
        <div
          key={active.id}
          className="grid grid-cols-1 sm:grid-cols-[1fr_1.05fr]"
        >
          {/* Coluna de texto */}
          <div className="relative order-2 flex flex-col justify-center px-5 py-7 sm:order-1 sm:px-7 sm:py-9">
            {/* Textura da ambiente da cena */}
            <img
              src={active.image}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[.07] mix-blend-multiply"
            />

            <div className="relative">
              <span
                className="hs-rise block text-[9px] font-bold uppercase tracking-[.34em] text-[#34483d]/70"
                style={{ animationDelay: "60ms" }}
              >
                {active.kicker}
              </span>

              <h3
                className="hs-serif hs-rise mt-4 text-[clamp(1.45rem,3.1vw,2.3rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[#1e2b24]"
                style={{ animationDelay: "150ms" }}
              >
                {active.title}
                <span className="block italic text-[#34483d]">
                  {active.title2}
                </span>
              </h3>

              <div
                className="hs-rise mt-6 h-px w-full bg-[#283b31]/12"
                style={{ animationDelay: "260ms" }}
              />

              <div
                className="hs-rise mt-4 flex items-end justify-between gap-4"
                style={{ animationDelay: "340ms" }}
              >
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[.2em] text-[#283b31]/45">
                    Peça em destaque
                  </p>
                  <p className="hs-serif mt-1.5 truncate text-lg text-[#1e2b24]">
                    {active.product}
                  </p>
                </div>
                <p className="hs-serif shrink-0 text-lg text-[#34483d]">
                  {active.price}
                </p>
              </div>

              <span
                className="hs-rise mt-6 inline-flex items-center gap-2 border-b border-[#283b31]/30 pb-1 text-[9px] font-bold uppercase tracking-[.26em] text-[#283b31]"
                style={{ animationDelay: "420ms" }}
              >
                Ver produto
                <ArrowRight className="h-3 w-3" />
              </span>
            </div>
          </div>

          {/* Coluna fotográfica */}
          <div className="relative order-1 min-h-[210px] overflow-hidden bg-[#e8e3d8] sm:order-2 sm:min-h-[340px]">
            <img
              key={`photo-${active.id}`}
              src={active.productImage}
              alt={active.product}
              loading="lazy"
              decoding="async"
              className="hs-ken absolute inset-0 h-full w-full object-cover"
              style={{ animationPlayState: playState }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 to-transparent sm:border-l sm:border-[#283b31]/10" />
          </div>
        </div>

        {/* RODAPÉ — índice de cenas */}
        <div className="flex items-center gap-3 px-5 pb-5 pt-5 sm:px-7 sm:pb-6">
          {showcaseScenes.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setScene(index)}
              aria-label={`Ver cena ${index + 1}: ${item.kicker}`}
              aria-current={index === scene}
              className="group flex items-center gap-2"
            >
              <span
                className={`text-[9px] font-bold tracking-[.2em] transition-colors ${
                  index === scene
                    ? "text-[#283b31]"
                    : "text-[#283b31]/30 group-hover:text-[#283b31]/60"
                }`}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span
                className={`h-px transition-all duration-500 ${
                  index === scene
                    ? "w-9 bg-[#34483d]"
                    : "w-4 bg-[#283b31]/20 group-hover:bg-[#283b31]/40"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function StorePreview() {
  return (
    <div className="relative mx-auto w-full max-w-[640px]">
      <div className="absolute -inset-8 rounded-[42px] bg-violet-500/20 blur-3xl" />

      <div className="relative overflow-hidden rounded-[28px] bg-white shadow-[0_35px_100px_rgba(0,0,0,.32)]">
        <div className="flex h-11 items-center gap-2 bg-slate-100 px-4">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <div className="ml-4 flex h-6 flex-1 items-center rounded-lg bg-white px-3">
            <span className="truncate text-[9px] text-slate-400">
              minha-loja.homsteg.com
            </span>
          </div>
        </div>

        <div className="bg-[#f8f7f4] p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950 text-white">
                <ShoppingBag className="h-3.5 w-3.5" />
              </div>
              <span className="text-[11px] font-black">URBAN STORE</span>
            </div>

            <div className="flex gap-3 text-[8px] font-semibold text-slate-500">
              <span>Início</span>
              <span>Produtos</span>
              <span>Sobre</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-[1.1fr_.9fr] gap-4">
            <div className="relative min-h-[215px] overflow-hidden rounded-[22px] bg-[#283b31] p-6 text-white">
              <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-cyan-400/30 blur-2xl" />
              <div className="absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-fuchsia-500/30 blur-3xl" />

              <div className="relative z-10 max-w-[220px]">
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[8px] font-semibold backdrop-blur">
                  NOVA COLEÇÃO
                </span>
                <h3 className="mt-5 text-2xl font-black leading-[1.02] tracking-[-0.05em]">
                  Estilo que
                  <br />
                  acompanha
                  <br />
                  o teu ritmo.
                </h3>
                <button className="mt-5 rounded-xl bg-white px-3.5 py-2 text-[9px] font-bold text-slate-950">
                  Comprar agora
                </button>
              </div>

              <div className="absolute bottom-3 right-3 h-32 w-24 rotate-6 overflow-hidden rounded-2xl shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=500&q=80"
                  alt="Moda"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <ProductMini
                image="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=500&q=80"
                name="Sneaker Urban"
                price="MT 2.490"
                badge="Novo"
              />
              <ProductMini
                image="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=500&q=80"
                name="Watch Classic"
                price="MT 3.890"
              />
              <ProductMini
                image="https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=500&q=80"
                name="Essential Tee"
                price="MT 890"
              />
              <ProductMini
                image="https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=500&q=80"
                name="Collection"
                price="MT 1.590"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -left-8 bottom-12 hidden rounded-2xl bg-white p-4 shadow-[0_20px_50px_rgba(15,23,42,.2)] sm:block">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[9px] font-medium text-slate-400">
              Vendas hoje
            </p>
            <p className="text-sm font-black text-slate-950">+38,6%</p>
          </div>
        </div>
      </div>

      <div className="absolute -right-7 top-20 hidden rounded-2xl bg-slate-950 p-4 text-white shadow-[0_20px_50px_rgba(15,23,42,.3)] sm:block">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[9px] text-white/50">Novo pedido</p>
            <p className="text-sm font-black">MT 4.850</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardPreview() {
  const bars = [34, 52, 42, 68, 58, 82, 72, 92, 66, 88, 76, 96];

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-slate-950 p-3 shadow-[0_30px_90px_rgba(15,23,42,.2)]">
      <div className="flex min-h-[410px] overflow-hidden rounded-[22px] bg-[#f7f8fc]">
        <aside className="hidden w-48 shrink-0 bg-slate-950 p-4 md:block">
          <div className="mb-7">
            <HomstegLogo size={36} className="text-white" />
          </div>

          <div className="space-y-1">
            {[
              [<LayoutDashboard />, "Visão geral", true],
              [<Package />, "Produtos", false],
              [<ShoppingBag />, "Pedidos", false],
              [<Users />, "Clientes", false],
              [<Palette />, "Design", false],
            ].map(([icon, label, active], index) => (
              <div
                key={index}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[10px] font-semibold ${
                  active
                    ? "bg-violet-600 text-white"
                    : "text-white/45 hover:bg-white/5"
                }`}
              >
                {icon as ReactNode}
                {label as string}
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl bg-white/5 p-3">
            <div className="mb-2 flex items-center gap-2">
              <Zap className="h-3.5 w-3.5 text-cyan-300" />
              <span className="text-[9px] font-bold text-white">
                Crescimento
              </span>
            </div>
            <p className="text-[8px] leading-relaxed text-white/40">
              A tua loja está a crescer esta semana.
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-4 md:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[9px] font-medium text-slate-400">
                Segunda-feira, 21 Setembro
              </p>
              <h3 className="mt-1 text-lg font-black tracking-[-0.04em] text-slate-950">
                Olá, Chazuca 👋
              </h3>
            </div>

            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-[9px] font-bold text-violet-700">
              F
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-4">
            {[
              ["Vendas", "MT 48.920", "+18,4%"],
              ["Pedidos", "128", "+12,2%"],
              ["Clientes", "864", "+9,8%"],
              ["Produtos", "428", "+4,1%"],
            ].map(([label, value, growth]) => (
              <div
                key={label}
                className="rounded-2xl bg-white p-3 shadow-sm"
              >
                <p className="text-[8px] font-medium text-slate-400">{label}</p>
                <p className="mt-1 text-sm font-black text-slate-950">
                  {value}
                </p>
                <p className="mt-1 text-[7px] font-bold text-emerald-500">
                  {growth}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-[1.5fr_.8fr]">
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[8px] font-medium text-slate-400">
                    Desempenho
                  </p>
                  <p className="mt-1 text-sm font-black text-slate-950">
                    Vendas da loja
                  </p>
                </div>
                <span className="rounded-lg bg-violet-50 px-2 py-1 text-[8px] font-bold text-violet-600">
                  30 dias
                </span>
              </div>

              <div className="mt-6 flex h-32 items-end gap-1.5">
                {bars.map((height, index) => (
                  <div
                    key={index}
                    className="flex flex-1 items-end"
                    style={{
                      height: `${height}%`,
                      animation: `barGrow .9s ease-out ${
                        index * 45
                      }ms both`,
                    }}
                  >
                    <div
                      className={`w-full rounded-t-md ${
                        index === 11
                          ? "bg-violet-600"
                          : "bg-violet-100"
                      }`}
                      style={{ height: "100%" }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950 p-4 text-white">
              <div className="flex items-center justify-between">
                <p className="text-[8px] text-white/50">Pedidos recentes</p>
                <ArrowUpRight className="h-3.5 w-3.5 text-white/40" />
              </div>

              <div className="mt-4 space-y-3">
                {[
                  ["#28491", "MT 2.490"],
                  ["#28490", "MT 1.890"],
                  ["#28489", "MT 4.850"],
                  ["#28488", "MT 790"],
                ].map(([order, amount]) => (
                  <div
                    key={order}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-lg bg-white/10" />
                      <span className="text-[8px] font-semibold">
                        {order}
                      </span>
                    </div>
                    <span className="text-[8px] font-bold text-cyan-300">
                      {amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export function PeopleShopping() {
  return (
    <div className="relative overflow-hidden rounded-[30px] border border-slate-200 bg-white p-3">
      <div className="relative h-[440px] overflow-hidden rounded-[24px]">
        <img
          src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=85"
          alt="Pessoa a fazer compras numa loja online"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

        <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/90 p-4 shadow-xl backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[9px] font-medium text-slate-400">
                EXPERIÊNCIA DE COMPRA
              </p>
              <p className="mt-1 text-sm font-black text-slate-950">
                Simples para quem compra.
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white">
              <ShoppingBag className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
