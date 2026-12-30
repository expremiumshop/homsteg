import { ModelProductCard } from "./ModelProductCard";
import { useI18n } from "@/lib/i18n-context";

export interface NovaProduct {
  id: string | number;
  slug: string;
  name: string;
  description?: string | null;
  image?: string | null;
  price: number | string;
  compare_at_price?: number | string | null;
  featured?: boolean;
  active?: boolean;
  created_at?: string;
}

interface ProductGridProps {
  products?: NovaProduct[];
  loading?: boolean;
  error?: string | null;
  storeName?: string;
  storeSlug?: string;
  title?: string;
  /** Mensagem quando a pesquisa/filtro não devolve produtos. */
  emptyMessage?: string;

  /** Modelo de cartão escolhido pela loja (1..8). */
  productCardModel?: string | null;

  /** WhatsApp para o botão Comprar (modelo 5). */
  whatsappNumber?: string;
}

export function ProductGrid({
  products = [],
  loading = false,
  error = null,
  storeName = "NOVA STORE",
  storeSlug,
  title,
  emptyMessage,
  productCardModel,
  whatsappNumber,
}: ProductGridProps) {
  const { t } = useI18n();

  return (
    <section className="w-full bg-background px-3 py-2 sm:px-4 md:py-3">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-3">
          <h2 className="mb-1 text-2xl font-bold text-foreground md:text-3xl">
            {title ?? t("grid.title")}
          </h2>

          <p className="text-sm text-muted-foreground">
            {t("grid.subtitle")}
          </p>
        </div>

        {loading && (
          <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted-foreground">
            {t("grid.loading")}
          </div>
        )}

        {!loading && error && (
          <div className="mb-4 rounded-2xl border border-border bg-white p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-white p-10 text-center text-sm text-muted-foreground">
            {emptyMessage ?? (
              <>
                {t("grid.empty")}
                <br />
                {t("grid.emptyHint")}
              </>
            )}
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div
            className="
              grid
              grid-cols-2
              gap-2
              sm:gap-3
              md:grid-cols-4
              md:gap-4
              lg:grid-cols-6
              lg:gap-4
              xl:grid-cols-8
            "
          >
            {products.map((product) => (
              <ModelProductCard
                key={product.id}
                slug={product.slug}
                name={product.name}
                description={product.description}
                image={product.image}
                price={product.price}
                compare_at_price={product.compare_at_price}
                featured={product.featured}
                model={productCardModel}
                storeName={storeName}
                storeSlug={storeSlug}
                whatsappNumber={whatsappNumber}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductGrid;
