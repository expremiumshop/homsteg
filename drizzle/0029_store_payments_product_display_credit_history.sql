-- 0029 — PAGAMENTOS DA LOJA, TEXTOS DO PRODUTO E HISTÓRICO DE CRÉDITOS
--
-- Aditiva e idempotente:
--   - pagamentos configuráveis por loja (M-Pesa/e-Mola + ativo);
--     pagamento na entrega nasce ativo;
--   - textos fixos da página do produto (tema Nova) nascem DESLIGADOS;
--   - histórico de créditos da loja (data, descrição, valor).

ALTER TABLE "stores"
  ADD COLUMN IF NOT EXISTS "paymentMpesaNumber" varchar(20),
  ADD COLUMN IF NOT EXISTS "paymentEmolaNumber" varchar(20),
  ADD COLUMN IF NOT EXISTS "paymentMpesaActive" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "paymentEmolaActive" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "paymentCodActive" boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "showVerifiedSupplier" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "showShippingTime" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "showCoupon" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "showLimitedOffer" boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS "store_credit_transactions" (
  "id" integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  "storeId" varchar(64) NOT NULL,
  "amount" integer NOT NULL,
  "balanceAfter" integer,
  "description" text NOT NULL,
  "createdAt" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "store_credit_transactions_store_idx"
  ON "store_credit_transactions" ("storeId", "createdAt");

-- Backfill do histórico para lojas que ainda não têm movimentos:
-- créditos iniciais (100.000) e cada compra no Market já feita.
-- Numa única instrução para a verificação NOT EXISTS ver o estado
-- anterior à inserção (evita duplicar em execuções repetidas).
INSERT INTO "store_credit_transactions"
  ("storeId", "amount", "balanceAfter", "description", "createdAt")
SELECT
  s."id",
  100000,
  NULL::integer,
  'Créditos iniciais de boas-vindas',
  s."createdAt"
FROM "stores" s
WHERE NOT EXISTS (
  SELECT 1 FROM "store_credit_transactions" t
  WHERE t."storeId" = s."id"
)
UNION ALL
SELECT
  m."storeId",
  -m."priceCredits",
  NULL::integer,
  'Compra no Market: ' || COALESCE(f."name", m."featureKey"),
  m."purchasedAt"
FROM "store_market_features" m
LEFT JOIN "market_features" f ON f."featureKey" = m."featureKey"
WHERE NOT EXISTS (
  SELECT 1 FROM "store_credit_transactions" t
  WHERE t."storeId" = m."storeId"
);
