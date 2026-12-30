import { useI18n } from "@/lib/i18n-context";

export default function ReviewsSection() {
  const { t } = useI18n();

  /*
   * A loja ainda não recolhe avaliações: não há média nem
   * estrelas para mostrar. Só aparece o estado vazio.
   */
  return (
    <section className="space-y-4 rounded-xl bg-white p-6">
      <h2 className="text-2xl font-bold text-gray-900">
        {t("product.reviews")}
      </h2>

      <div className="rounded-lg p-4 text-sm text-gray-500">
        {t("product.noReviews")}
        <br />
        {t("product.noReviewsHint")}
      </div>
    </section>
  );
}
