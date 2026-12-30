import "dotenv/config";

import { betterAuth } from "better-auth";

import { emailOTP } from "better-auth/plugins/email-otp";

import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { drizzle } from "drizzle-orm/node-postgres";
import { and, eq } from "drizzle-orm";
import { Pool } from "pg";

import * as authSchema from "../drizzle/auth-schema.js";
import { syncBetterAuthUser } from "./db.js";
import { sendLoginOtpEmail } from "./email.js";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL não está configurada.");
}

const secret = process.env.BETTER_AUTH_SECRET;

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET não está configurada.");
}

/*
 * Domínio oficial de produção. Frontend e API são servidos
 * na mesma origem (https://www.homsteg.com), pelo que o Better
 * Auth nunca deve receber pedidos de origens cruzadas.
 */
const OFFICIAL_PRODUCTION_URL = "https://www.homsteg.com";

const configuredBaseURL = process.env.BETTER_AUTH_URL?.trim();

/*
 * Verdadeiro em produção. A Vercel assinala sempre os deployments com
 * VERCEL=1, pelo que usamos também esse sinal — evita depender apenas
 * de NODE_ENV para as decisões de HTTPS/domínio.
 */
const isProduction =
  process.env.NODE_ENV === "production" ||
  process.env.VERCEL === "1";

/*
 * URL de recurso usada quando o host do pedido não está na
 * allowlist (ou não é resolvível). Mantém o comportamento
 * anterior: BETTER_AUTH_URL em dev, domínio oficial em produção.
 */
const fallbackBaseURL = (
  configuredBaseURL ||
  (isProduction
    ? OFFICIAL_PRODUCTION_URL
    : "http://localhost:3000")
).replace(/\/+$/, "");

/**
 * Extrai o host de BETTER_AUTH_URL (ex.: "localhost:3000").
 * Ignora valores inválidos em vez de rebentar o arranque.
 */
function getConfiguredHost(url: string | undefined) {
  if (!url) {
    return null;
  }

  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}

/*
 * Hosts autorizados a servir o fluxo Better Auth.
 *
 * O OAuth (Google) tem de começar e terminar SEMPRE na mesma
 * origem onde a app está aberta: o `redirect_uri` enviado ao
 * provider e o cookie `better-auth.state` são emitidos para essa
 * origem. Se a app for aberta em `http://127.0.0.1:3000` mas o
 * baseURL estiver fixo em `http://localhost:3000`, o pedido de
 * início fica cross-origin e o `state` deixa de ser preservado
 * (state_not_found / state_mismatch no callback).
 *
 * Com uma baseURL dinâmica, o Better Auth resolve a origem a
 * partir do Host do pedido (validado contra esta allowlist), pelo
 * que o fluxo fica sempre same-origin — em localhost, 127.0.0.1,
 * domínios oficiais e previews da Vercel.
 */
const baseURLHosts = Array.from(
  new Set(
    [
      "www.homsteg.com",
      "homsteg.com",
      "*.homsteg.com",
      "localhost:3000",
      "127.0.0.1:3000",
      getConfiguredHost(configuredBaseURL),
      process.env.VERCEL_URL || null,
    ].filter((host): host is string => Boolean(host)),
  ),
);

/*
 * Em produção a app é sempre servida sobre HTTPS (Vercel). O
 * protocolo é fixado em "https" para que o `redirect_uri` do OAuth
 * NUNCA nasça como `http://`: o adapter Node do Better Auth deriva o
 * esquema de `x-forwarded-proto` (o socket do serverless não é TLS),
 * pelo que, quando esse header não chega ao handler, o `redirect_uri`
 * saía como `http://…/api/auth/callback/google` — um valor que o
 * Google rejeita com `redirect_uri_mismatch` porque só o URI HTTPS
 * está registado.
 *
 * Em desenvolvimento mantém-se "auto" para o loopback em HTTP
 * (localhost/127.0.0.1) continuar a funcionar.
 */
const baseURL = {
  allowedHosts: baseURLHosts,
  protocol: (isProduction ? "https" : "auto") as "https" | "auto",
  fallback: fallbackBaseURL,
};

/*
 * Origens autorizadas a chamar /api/auth/*. A lista é explícita:
 * nenhum wildcard, nenhum "Access-Control-Allow-Origin: *".
 * (A baseURL dinâmica já acrescenta os `allowedHosts`; aqui
 * mantêm-se as origens oficiais e as de desenvolvimento.)
 */
const trustedOrigins = Array.from(
  new Set(
    [
      OFFICIAL_PRODUCTION_URL,
      "https://homsteg.com",
      "https://*.homsteg.com",
      fallbackBaseURL,
      configuredBaseURL,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : null,
    ].filter(
      (origin): origin is string => Boolean(origin),
    ),
  ),
);

/*
 * Login social (Better Auth socialProviders).
 *
 * As credenciais vêm SEMPRE de variáveis de ambiente — nunca
 * hardcoded. Um provider só fica ativo quando TODAS as
 * credenciais dele estão definidas:
 *
 * - Google:
 *     GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET
 *     (Google Cloud Console → OAuth 2.0 Client ID, tipo Web.
 *      Redirect URIs a registar (tem de bater EXATO):
 *        http://localhost:3000/api/auth/callback/google
 *        https://www.homsteg.com/api/auth/callback/google
 *      (O www é o domínio canónico — o apex 308-redireciona para
 *       o www, pelo que a produção envia SEMPRE o URI com www.
 *       Ter apenas https://homsteg.com/... registado dá Erro 400
 *       redirect_uri_mismatch.)
 *
 * - Apple:
 *     APPLE_CLIENT_ID (o "Services ID") e APPLE_CLIENT_SECRET
 *     (client secret JWT ES256 assinado com a Sign In with Apple
 *      key; válido no máximo 6 meses — tem de ser regenerado)
 *     APPLE_APP_BUNDLE_IDENTIFIER (opcional — usado como audience
 *      na validação do id_token)
 *     (Apple Developer → Sign in with Apple.
 *      Return URL a registar: {baseURL}/api/auth/callback/apple)
 *
 * Enquanto as credenciais não existirem, o provider é omitido:
 * o Better Auth não o registra e o frontend esconde o botão
 * correspondente (auth.socialProviders no tRPC).
 */
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

const appleClientId = process.env.APPLE_CLIENT_ID?.trim();
const appleClientSecret = process.env.APPLE_CLIENT_SECRET?.trim();
const appleAppBundleIdentifier =
  process.env.APPLE_APP_BUNDLE_IDENTIFIER?.trim();

const isGoogleSocialConfigured = Boolean(
  googleClientId && googleClientSecret,
);

const isAppleSocialConfigured = Boolean(
  appleClientId && appleClientSecret,
);

/**
 * Providers sociais ativos (dependem apenas das env).
 * O router tRPC expõe esta lista ao frontend para
 * mostrar/esconder os botões de login social.
 */
export const activeSocialProviders = {
  google: isGoogleSocialConfigured,
  apple: isAppleSocialConfigured,
} as const;

const pool = new Pool({
  connectionString: databaseUrl,
});

const authDb = drizzle(pool);

/**
 * Lê diretamente o utilizador Better Auth (tabela `user`).
 * É a fonte da verdade para `emailVerified`.
 */
export async function getBetterAuthUserById(
  userId: string,
) {
  const result = await authDb
    .select()
    .from(authSchema.user)
    .where(eq(authSchema.user.id, userId))
    .limit(1);

  return result[0] ?? null;
}

/**
 * Marca o email como confirmado.
 *
 * O HOMSTEG já não usa código de verificação no registo nem no
 * login. O email fica confirmado logo no cadastro e, no login,
 * qualquer conta antiga que ficou por confirmar é confirmada
 * nesse momento — ninguém fica preso no ecrã do código.
 */
export async function markEmailVerified(
  userId: string,
) {
  await authDb
    .update(authSchema.user)
    .set({ emailVerified: true })
    .where(
      and(
        eq(authSchema.user.id, userId),
        eq(authSchema.user.emailVerified, false),
      ),
    );
}

export const auth = betterAuth({
  appName: "HOMSTEG",

  secret,

  baseURL,

  trustedOrigins,

  /*
   * A app corre atrás do proxy da Vercel. Sem isto, o Better Auth
   * ignora `x-forwarded-host`/`x-forwarded-proto` ao resolver a
   * baseURL dinâmica e pode derivar o host/protocolo internos do
   * deployment (ex.: `http://…` ou o URL `*.vercel.app`), enviando ao
   * Google um `redirect_uri` diferente do registado. O host derivado
   * continua a ser validado contra `allowedHosts` acima.
   */
  advanced: {
    trustedProxyHeaders: true,
  },

  database: drizzleAdapter(authDb, {
    provider: "pg",
    schema: authSchema,
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },

  /*
   * Login social "Continuar com Google" / "Continuar com Apple".
   * Cada provider só é registrado quando as respetivas
   * credenciais existem (ver bloco acima). Sem credenciais,
   * o objeto fica vazio — comportamento idêntico ao de hoje.
   */
  socialProviders: {
    ...(isGoogleSocialConfigured && googleClientId && googleClientSecret
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          },
        }
      : {}),

    ...(isAppleSocialConfigured && appleClientId && appleClientSecret
      ? {
          apple: {
            clientId: appleClientId,
            clientSecret: appleClientSecret,
            ...(appleAppBundleIdentifier
              ? { appBundleIdentifier: appleAppBundleIdentifier }
              : {}),
          },
        }
      : {}),
  },

  /*
   * Página de aterragem para falhas do callback OAuth
   * (state_not_found, state_mismatch, invalid_code, ...
   * — Google/Apple). Em vez da página de erro crua do
   * Better Auth, o utilizador volta ao /login via
   * /login/social/callback com um toast. NÃO afeta o login
   * email/palavra-passe, que devolve erros em JSON.
   */
  onAPIError: {
    errorURL: "/login/social/callback",
  },

  /*
   * O plugin emailOTP fica ativo apenas para a recuperação
   * de palavra-passe (código por email). O registo e o login
   * já NÃO pedem código.
   */
  plugins: [
    emailOTP({
      otpLength: 6,

      expiresIn: 5 * 60,

      allowedAttempts: 3,

      storeOTP: "encrypted",

      sendVerificationOTP: async ({ email, otp }) => {
        await sendLoginOtpEmail(email, otp);
      },
    }),
  ],

  session: {
    expiresIn: 60 * 60 * 24 * 30,
    updateAge: 60 * 60 * 24,
  },

  databaseHooks: {
    user: {
      create: {
        /*
         * Registo sem código de verificação: a conta nasce
         * já com o email confirmado.
         */
        before: async (user) => ({
          data: {
            ...user,
            emailVerified: true,
          },
        }),

        after: async (user) => {
          await syncBetterAuthUser({
            userId: String(user.id),
            email: user.email,
            name: user.name,
          });
        },
      },

      update: {
        after: async (user) => {
          await syncBetterAuthUser({
            userId: String(user.id),
            email: user.email,
            name: user.name,
          });
        },
      },
    },

    /*
     * Login sem código: ao criar a sessão, uma conta antiga
     * ainda por confirmar passa a ter o email confirmado.
     */
    session: {
      create: {
        after: async (session) => {
          await markEmailVerified(String(session.userId));
        },
      },
    },
  },
});
