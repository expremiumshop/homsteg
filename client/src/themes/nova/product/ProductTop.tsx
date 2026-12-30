import { Share2, ShieldCheck } from "lucide-react";

import { useI18n } from "@/lib/i18n-context";

interface ProductTopProps {
  product: any;
  showVerifiedSupplier?: boolean;
}

export default function ProductTop({
  product,
  showVerifiedSupplier = false,
}: ProductTopProps) {
  const { t } = useI18n();
  return (
    <div className="w-full min-w-0 space-y-5">
      {/* =====================================================
          NOME DO PRODUTO
          ===================================================== */}

      <div className="w-full min-w-0 max-w-full overflow-hidden">
        <h1
          title={product?.name || t("product.noName")}
          className="
            block
            w-full
            min-w-0
            max-w-full
            break-words
            overflow-hidden
            text-2xl
            font-bold
            leading-tight
            text-gray-900
            lg:text-3xl
          "
        >
          {product?.name || t("product.noName")}
        </h1>
      </div>

      {/* =====================================================
          STATUS DO PRODUTO + COMPARTILHAR
          ===================================================== */}

      <div
        className="
          flex
          w-full
          min-w-0
          flex-wrap
          items-center
          justify-between
          gap-3
        "
      >
        {/* FORNECEDOR VERIFICADO (opcional pela loja) */}

        {showVerifiedSupplier && (
          <div
            className="
              flex
              min-w-0
              max-w-full
              items-center
              gap-3
              rounded-lg
              border
              border-green-200
              bg-green-50
              px-4
              py-3
            "
          >
            <ShieldCheck
              className="
                h-5
                w-5
                shrink-0
                text-green-600
              "
            />

            <div className="min-w-0 max-w-full">
              <p
                className="
                  max-w-full
                  break-words
                  text-sm
                  font-semibold
                  text-green-700
                "
              >
                ✓ {t("product.verifiedSupplier")}
              </p>

              <p
                className="
                  max-w-full
                  break-words
                  text-xs
                  text-gray-600
                "
              >
                {t("product.reviewedSafe")}
              </p>
            </div>
          </div>
        )}

        {/* COMPARTILHAR */}

        <button
          type="button"
          className="
            flex
            shrink-0
            items-center
            gap-2
            text-sm
            text-gray-500
            transition
            hover:text-orange-500
            active:scale-95
          "
        >
          <Share2 size={18} />
          {t("product.share")}
        </button>
      </div>
    </div>
  );
}