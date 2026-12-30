# Migração 0029 pendente (HOMSTEG)

A correção da Parte A e da Parte B já está no código, mas **a base de dados real da HOMSTEG ainda não tem a migração 0029**. Não publiques o código novo antes de aplicar esta migração.

Ficheiro da migração: `drizzle/0029_store_payments_product_display_credit_history.sql` (aditiva e idempotente; não apaga dados).

## 1. Ligar à base certa da HOMSTEG

No ficheiro `.env` na raiz do projeto, coloca a ligação da base HOMSTEG:

```env
MIGRATION_DATABASE_URL="postgresql://..."
```

Podes usar a mesma ligação em `DATABASE_URL`. Confirma que é a base da HOMSTEG (tem a tabela `stores` com as lojas reais) e **não** a base do INFROHOT. Nunca faças commit do `.env`.

## 2. Aplicar a migração

Na raiz do projeto, corre:

```bash
pnpm install
pnpm run db:push
```

O `db:push` corre `drizzle-kit generate && drizzle-kit migrate` e aplica a migração 0029 pendente.

Alternativa só com SQL (se preferires):

```bash
psql "$MIGRATION_DATABASE_URL" -v ON_ERROR_STOP=1 -f drizzle/0029_store_payments_product_display_credit_history.sql
```

Se usares a alternativa SQL, a migração fica aplicada mas não fica registada na tabela de controlo do Drizzle. O `pnpm run db:push` é o método recomendado.

## 3. Confirmar que ficou aplicada

Corre na mesma base:

```sql
SELECT column_name
FROM information_schema.columns
WHERE table_name = 'stores'
  AND column_name IN (
    'paymentMpesaNumber','paymentEmolaNumber',
    'paymentMpesaActive','paymentEmolaActive','paymentCodActive',
    'showVerifiedSupplier','showShippingTime','showCoupon','showLimitedOffer'
  );
-- Tem de devolver 9 linhas.

SELECT to_regclass('public.store_credit_transactions');
-- Tem de devolver store_credit_transactions.

SELECT count(*) FROM "store_credit_transactions";
-- Tem de ser maior que 0 (histórico inicial preenchido).
```

O valor por omissão fica: pagamento na entrega ativo; M-Pesa/e-Mola inativos; os quatro textos do produto desligados.

## 4. Publicar e confirmar

1. Faz deploy da versão atual da `main` na Vercel (o último commit foi enviado com `[skip ci]`, por isso não publicou sozinho).
2. Confirma em `https://homsteg.com` e em `https://homsteg-servicos.homsteg.com`:
   - O aviso e o botão “Comprar espaço no Market” só aparecem quando a loja está no limite.
   - O checkout só mostra métodos de pagamento ativos da loja.
   - Pesquisa sem resultados mostra `Nenhum produto encontrado para “…”`.
   - O título da categoria mostra o nome certo.
   - Os créditos e o histórico aparecem em `/app/credits`.
   - Produto sem avaliações já não mostra 4.8 nem estrelas.
