import { Timer, TicketPercent } from "lucide-react";
import { useEffect, useState } from "react";

import { useI18n } from "@/lib/i18n-context";

interface PromotionBarProps {
  product?: any;
  showLimitedOffer?: boolean;
  showCoupon?: boolean;
}

export default function PromotionBar({
  product,
  showLimitedOffer = false,
  showCoupon = false,
}: PromotionBarProps) {
  const { t } = useI18n();

  const [time, setTime] = useState({
    hours: 2,
    minutes: 15,
    seconds: 40,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTime((prev) => {
        let seconds = prev.seconds - 1;
        let minutes = prev.minutes;
        let hours = prev.hours;

        if (seconds < 0) {
          seconds = 59;
          minutes--;
        }

        if (minutes < 0) {
          minutes = 59;
          hours--;
        }

        if (hours < 0) {
          hours = 0;
          minutes = 0;
          seconds = 0;
        }

        return {
          hours,
          minutes,
          seconds,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!showLimitedOffer && !showCoupon) {
    return null;
  }

  return (
    <div
      className="
        rounded-xl
        bg-gradient-to-r
        from-orange-500
        to-red-500
        p-5
        text-white
        shadow-sm
      "
    >
      {/* TÍTULO (oferta limitada) */}
      {showLimitedOffer && (
        <div
          className="
            flex
            items-center
            gap-3
          "
        >
          <div
            className="
              rounded-full
              bg-white/20
              p-2
            "
          >
            <Timer size={26} />
          </div>

          <div>
            <h3
              className="
                text-lg
                font-bold
              "
            >
              {t("product.limitedOffer")}
            </h3>

            <p
              className="
                text-sm
                opacity-90
              "
            >
              {t("product.enjoyBefore")}
            </p>
          </div>
        </div>
      )}

      {/* TEMPO + CUPOM */}
      <div
        className="
          mt-5
          flex
          flex-wrap
          items-center
          gap-4
        "
      >
        {/* CONTADOR */}
        {showLimitedOffer && (
          <div
            className="
              rounded-lg
              bg-white
              px-5
              py-3
              text-lg
              font-bold
              text-red-600
            "
          >
            {String(time.hours).padStart(2, "0")}:
            {String(time.minutes).padStart(2, "0")}:
            {String(time.seconds).padStart(2, "0")}
          </div>
        )}

        {/* CUPOM */}
        {showCoupon && (
          <div
            className="
              flex
              items-center
              gap-2
              rounded-lg
              border
              border-white/30
              bg-white/20
              px-5
              py-3
              font-semibold
            "
          >
            <TicketPercent size={21} />

            <div>
              <p>{t("product.couponShort")}</p>

              <p
                className="
                  text-xs
                  opacity-80
                "
              >
                {t("product.saveOnThis")}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}