import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

/* ============================================================
   ENUMS
   ============================================================ */

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const storeStatusEnum = pgEnum("store_status", [
  "draft",
  "active",
  "suspended",
]);

export const storeMemberRoleEnum = pgEnum("store_member_role", [
  "owner",
  "manager",
  "staff",
]);

export const applicationStatusEnum = pgEnum("application_status", [
  "pending",
  "approved",
  "rejected",
  "changes_requested",
]);

export const productStatusEnum = pgEnum("product_status", [
  "draft",
  "active",
  "archived",
]);

/* ============================================================
   USERS
   ============================================================ */

export const users = pgTable("users", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),

  openId: varchar("openId", {
    length: 64,
  })
    .notNull()
    .unique(),

  name: text("name"),

  email: varchar("email", {
    length: 320,
  }),

  passwordHash: varchar("passwordHash", {
    length: 255,
  }),

  loginMethod: varchar("loginMethod", {
    length: 64,
  }),

  role: userRoleEnum("role").default("user").notNull(),

  createdAt: timestamp("createdAt", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updatedAt", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  lastSignedIn: timestamp("lastSignedIn", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});

/* ============================================================
   STORES
   ============================================================ */

export const stores = pgTable(
  "stores",
  {
    id: varchar("id", {
      length: 64,
    }).primaryKey(),

    name: varchar("name", {
      length: 120,
    }).notNull(),

    slug: varchar("slug", {
      length: 120,
    })
      .notNull()
      .unique(),

    category: varchar("category", {
      length: 80,
    })
      .notNull()
      .default("General"),

    /*
     * Campo histórico mantido para compatibilidade com
     * dados antigos. Sempre "free": a HOMSTEG é uma
     * plataforma 100% gratuita, sem planos.
     */
    planKey: varchar("planKey", {
      length: 32,
    })
      .notNull()
      .default("free"),

    /*
     * Créditos da loja (coluna histórica "creditMzn").
     *
     * Os créditos são uma UNIDADE INTERNA da HOMSTEG
     * (não são dinheiro nem moeda) e servem APENAS
     * para comprar/desbloquear funcionalidades,
     * modelos e componentes no Market.
     *
     * Toda loja começa automaticamente com 100.000
     * créditos gratuitos. O Admin pode ajustar o
     * saldo na secção "Créditos". Criar e usar a
     * loja é sempre gratuito.
     */
    creditMzn: integer("creditMzn").notNull().default(100000),

    /*
     * Crédito de COMISSÃO da loja (em créditos, unidade
     * interna da plataforma — nunca moeda). É um
     * HISTÓRICO ACUMULADO: nasce a 0, só cresce a cada
     * comissão recebida e nunca diminui. Cada comissão
     * também é somada ao crédito atual (creditMzn).
     */
    commissionCredit: integer("commissionCredit").notNull().default(0),

    /*
     * Crédito de BÔNUS da loja (em créditos, unidade
     * interna da plataforma — nunca moeda). Nasce a 0 e
     * é atribuído por campanhas/bônus do Admin.
     */
    bonusCredit: integer("bonusCredit").notNull().default(0),

    /*
     * Código exclusivo da loja (~8 caracteres). Pode ser
     * partilhado pelo proprietário para convidar outras
     * pessoas; um código pode ser utilizado por várias
     * outras lojas. Único por loja (índice stores_store_code_unique).
     */
    storeCode: varchar("storeCode", {
      length: 16,
    }),

    status: storeStatusEnum("status").notNull().default("draft"),

    currency: varchar("currency", {
      length: 8,
    })
      .notNull()
      .default("MZN"),

    /*
     * Idioma de exibição da loja pública, escolhido em
     * Configurações → Idioma e moeda.
     *
     * "pt" = Português (predefinido, aplicado também às
     *        lojas já existentes pelo DEFAULT da migração)
     * "en" = English
     */
    language: varchar("language", {
      length: 8,
    })
      .notNull()
      .default("pt"),

    customDomain: varchar("customDomain", { length: 253 }),
    customDomainVerificationToken: varchar("customDomainVerificationToken", {
      length: 64,
    }),
    customDomainVerifiedAt: timestamp("customDomainVerifiedAt", {
      withTimezone: true,
    }),

    /* Domínio personalizado e prova TXT de propriedade. */
    whatsapp: varchar("whatsapp", {
      length: 40,
    }),

    /*
     * Tema visual escolhido pela loja.
     *
     * null = ainda não escolheu nenhum tema.
     *
     * Exemplos:
     * "nova"
     * "luxe"
     * "market"
     * "urban"
     * "essenza"
     * "prime"
     * "caliza"
     * "chazuca"
     */
    themeKey: varchar("themeKey", {
      length: 32,
    }),

    /*
   * Identidade visual da loja (não do tema).
   *
   * Guardam CHAVES R2 (não URLs assinadas) sob
n   * stores/{storeId}/branding/.
   * null = usar o visual demo do tema.
   */
    logoKey: varchar("logoKey", {
      length: 255,
    }),

    bannerKey: varchar("bannerKey", {
      length: 255,
    }),

    /*
     * Banners adicionais da loja (para além do
     * bannerKey legado). Guardam CHAVES R2 sob
     * stores/{storeId}/branding/.
     * Array vazio = nenhum banner extra.
     */
    bannerKeys: text("bannerKeys").array().notNull().default([]),

    /*
     * Modelo dos cartões de produto no tema Nova.
     * null = modelo atual (1).
     * Valores: "1".."8" (ver BrandingPage / ProductCard).
     */
    productCardModel: varchar("productCardModel", {
      length: 8,
    }),

    /*
     * Modelo de banner do carrossel (tema Nova).
     * null = modelo atual (1).
     * Valores: "1".."9" (ver bannerModels;
     * "9" = Simples, imagem única do 10banner).
     */
    bannerModel: varchar("bannerModel", {
      length: 8,
    }),

    /*
     * Modelo dos botões de navegação (tema Nova).
     * null = modelo atual (1).
     * Valores: "1".."5" (ver navButtonModels).
     */
    navButtonModel: varchar("navButtonModel", {
      length: 8,
    }),

    /*
     * Modelo do header/cabeçalho (tema Nova).
     * null = modelo atual (1).
     * Valores: "1".."3" (ver headerModels).
     */
    headerModel: varchar("headerModel", {
      length: 8,
    }),

    /*
     * Modelo do footer/rodapé (tema Nova).
     * null = modelo atual (1).
     * Valores: "1".."3" (ver footerModels).
     */
    footerModel: varchar("footerModel", {
      length: 8,
    }),

    /*
     * Modelo dos cartões de categoria/Seções (tema Nova).
     * null = modelo atual (1).
     * Valores: "1".."3" (ver categoryCardModels).
     */
    categoryCardModel: varchar("categoryCardModel", {
      length: 8,
    }),

    /*
     * Título/subtítulo por banner (tema Nova).
     * Array paralelo a bannerKeys+bannerKey (após
     * achatamento), por índice de slide.
     */
    bannerTexts: jsonb("bannerTexts")
      .$type<{ title?: string; subtitle?: string }[]>()
      .notNull()
      .default([]),

    /*
     * Elementos opcionais por banner (tema Nova):
     * mapa keyed por chave R2 do banner → botão, texto,
     * animação e contagem decrescente independentes.
     */
    bannerFeatures: jsonb("bannerFeatures")
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),

    /*
     * Pagamentos configurados pela loja (checkout).
     * M-Pesa/e-Mola só aparecem no checkout quando ativos e
     * com número preenchido. Pagamento na entrega nasce ativo.
     */
    paymentMpesaNumber: varchar("paymentMpesaNumber", { length: 20 }),
    paymentEmolaNumber: varchar("paymentEmolaNumber", { length: 20 }),
    paymentMpesaActive: boolean("paymentMpesaActive")
      .notNull()
      .default(false),
    paymentEmolaActive: boolean("paymentEmolaActive")
      .notNull()
      .default(false),
    paymentCodActive: boolean("paymentCodActive")
      .notNull()
      .default(true),

    /*
     * Textos fixos da página do produto (tema Nova).
     * Desligados por omissão: só aparecem se a loja os ligar.
     */
    showVerifiedSupplier: boolean("showVerifiedSupplier")
      .notNull()
      .default(false),
    showShippingTime: boolean("showShippingTime")
      .notNull()
      .default(false),
    showCoupon: boolean("showCoupon").notNull().default(false),
    showLimitedOffer: boolean("showLimitedOffer")
      .notNull()
      .default(false),

    createdAt: timestamp("createdAt", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updatedAt", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => [
    /*
     * Código exclusivo da loja: único por loja
     * (migração 0023). Permite consultas rápidas
     * por código (convites/indicações).
     */
    uniqueIndex("stores_store_code_unique").on(table.storeCode),
    uniqueIndex("stores_custom_domain_unique").on(table.customDomain),
  ]
);

/* ============================================================
   STORE MEMBERS
   ============================================================ */

export const storeMembers = pgTable(
  "storeMembers",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),

    storeId: varchar("storeId", {
      length: 64,
    }).notNull(),

    userId: integer("userId").notNull(),

    role: storeMemberRoleEnum("role").notNull().default("owner"),

    createdAt: timestamp("createdAt", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => [
    /*
     * Índices de desempenho (migração 0022): verificação de
     * acesso (userId + storeId) e listagem de membros por loja.
     */
    index("store_members_user_store_idx").on(table.userId, table.storeId),
    index("store_members_store_id_idx").on(table.storeId),
  ]
);

/* ============================================================
   STORE APPLICATIONS
   ============================================================ */

/**
 * Candidaturas para criação de novas lojas.
 *
 * O utilizador primeiro envia uma candidatura.
 * A loja só deve ser ativada depois da aprovação
 * do administrador.
 */

export const storeApplications = pgTable("storeApplications", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),

  userId: integer("userId").notNull(),

  status: applicationStatusEnum("status").notNull().default("pending"),

  businessTypes: text("businessTypes"),

  fullName: varchar("fullName", {
    length: 160,
  }).notNull(),

  username: varchar("username", {
    length: 80,
  }).notNull(),

  phone: varchar("phone", {
    length: 40,
  }).notNull(),

  alternativePhone: varchar("alternativePhone", {
    length: 40,
  }),

  whatsapp: varchar("whatsapp", {
    length: 40,
  }),

  country: varchar("country", {
    length: 80,
  }).notNull(),

  province: varchar("province", {
    length: 100,
  }),

  district: varchar("district", {
    length: 100,
  }),

  neighborhood: varchar("neighborhood", {
    length: 120,
  }),

  storeName: varchar("storeName", {
    length: 120,
  }).notNull(),

  storeSlug: varchar("storeSlug", {
    length: 120,
  }).notNull(),

  notes: text("notes"),

  adminNotes: text("adminNotes"),

  createdAt: timestamp("createdAt", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updatedAt", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  reviewedAt: timestamp("reviewedAt", {
    withTimezone: true,
  }),
});

/* ============================================================
   MARKET FEATURES
   ============================================================ */

/*
 * Catálogo comercial do módulo MARKET.
 *
 * O que se vende no Market são FUNCIONALIDADES de
 * personalização da loja (header, banner, category-card,
 * product-card, footer) — nunca produtos físicos.
 *
 * Cada linha é uma "funcionalidade Market": um componente
 * estrutural comercializado em créditos.
 *
 * A estrutura de código de cada funcionalidade vive
 * isolada em client/src/components/dashboard/market/
 * components/*; aqui vivem apenas os dados comerciais
 * (nome, descrição, categoria, preço em créditos e
 * status), administráveis pelo Admin sem tocar em código.
 */
export const marketFeatureStatusEnum = pgEnum("market_feature_status", [
  "active",
  "inactive",
]);

export const marketCategoryEnum = pgEnum("market_category", [
  "header",
  "banner",
  "category_card",
  "product_card",
  "nav_button",
  "footer",
  "stock",
]);

export const marketFeatures = pgTable("market_features", {
  id: varchar("id", {
    length: 64,
  }).primaryKey(),

  /* Nome comercial apresentado no Market e no Admin. */
  name: varchar("name", {
    length: 120,
  }).notNull(),

  description: text("description").notNull(),

  category: marketCategoryEnum("category").notNull(),

  /*
   * Preço da funcionalidade em créditos.
   * Fonte única de verdade: nunca hardcoded no cliente.
   */
  priceCredits: integer("priceCredits").notNull().default(0),

  status: marketFeatureStatusEnum("status").notNull().default("active"),

  /*
   * Referência ao código correspondente
   * (ex.: "1header", "2banner", "3product").
   * É o elo entre o registo comercial e o componente
   * isolado em market/components/<categoria>/<featureKey>/page.tsx.
   */
  featureKey: varchar("featureKey", {
    length: 64,
  }).notNull(),

  /* Ordenação manual dentro da categoria. */
  sortOrder: integer("sortOrder").notNull().default(0),

  createdAt: timestamp("createdAt", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updatedAt", {
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});

/* ============================================================
   STORE MARKET FEATURES

   Compras/desbloqueios do Market por loja.
   Cada linha é uma funcionalidade comprada
   (ex.: "4product") por uma loja, com o preço em
   créditos registado no momento da compra.

   É a única fonte de verdade do desbloqueio: nada
   de localStorage. Uma linha por loja + featureKey
   (índice único).
   ============================================================ */
export const storeMarketFeatures = pgTable(
  "store_market_features",
  {
    id: varchar("id", {
      length: 64,
    }).primaryKey(),

    storeId: varchar("storeId", {
      length: 64,
    }).notNull(),

    /* Referência ao código do Market (ex.: "4product"). */
    featureKey: varchar("featureKey", {
      length: 64,
    }).notNull(),

    /* Preço em créditos registado no momento da compra. */
    priceCredits: integer("priceCredits").notNull().default(0),

    purchasedAt: timestamp("purchasedAt", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => [
    uniqueIndex("store_market_features_store_feature_idx").on(
      table.storeId,
      table.featureKey
    ),
    index("store_market_features_store_id_idx").on(table.storeId),
  ]
);

/* ============================================================
   STORE CREDIT TRANSACTIONS (histórico de créditos)

   Regista cada movimento do saldo de créditos da loja:
   créditos iniciais, compras no Market, comissões, bônus e
   ajustes do Admin. O saldo continua a viver em stores.creditMzn.
   ============================================================ */
export const storeCreditTransactions = pgTable(
  "store_credit_transactions",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),

    storeId: varchar("storeId", {
      length: 64,
    }).notNull(),

    /* Valor do movimento: positivo entra, negativo sai. */
    amount: integer("amount").notNull(),

    /* Saldo depois do movimento (null nos registos antigos). */
    balanceAfter: integer("balanceAfter"),

    description: text("description").notNull(),

    createdAt: timestamp("createdAt", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => [
    index("store_credit_transactions_store_idx").on(
      table.storeId,
      table.createdAt
    ),
  ]
);

/* ============================================================
   STORE CATEGORIES
   ============================================================ */

/*
 * Categorias criadas pelo utilizador para a sua loja.
 * São a única fonte de categorias no selector de produtos:
 * nada é derivado de produtos nem pré-preenchido.
 */
export const storeCategories = pgTable(
  "store_categories",
  {
    id: varchar("id", {
      length: 64,
    }).primaryKey(),

    storeId: varchar("storeId", {
      length: 64,
    }).notNull(),

    name: varchar("name", {
      length: 80,
    }).notNull(),

    createdAt: timestamp("createdAt", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updatedAt", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => [
    /* Índice de desempenho (migração 0022): categorias por loja. */
    index("store_categories_store_id_idx").on(table.storeId),
  ]
);

/* ============================================================
   PRODUCTS
   ============================================================ */

/**
 * Uma variante = uma combinação concreta de valores das
 * opções do produto (ex.: Tamanho=M, Cor=Preto) com preço,
 * stock e SKU próprios. Campos opcionais: quando vazios,
 * a variante herda o valor do produto.
 *
 * `values` usa os MESMOS nomes de opção de `products.options`
 * — o servidor valida a correspondência antes de persistir.
 */
export type ProductVariant = {
  values: Record<string, string>;
  priceMzn?: number | null;
  stock?: number | null;
  sku?: string | null;
};

export const products = pgTable(
  "products",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),

    storeId: varchar("storeId", {
      length: 64,
    }).notNull(),

    name: varchar("name", {
      length: 180,
    }).notNull(),

    slug: varchar("slug", {
      length: 180,
    }).notNull(),

    description: text("description"),

    priceMzn: integer("priceMzn").notNull(),

    compareAtPriceMzn: integer("compareAtPriceMzn"),

    sku: varchar("sku", {
      length: 80,
    }),

    stock: integer("stock").notNull().default(0),

    /*
     * Categoria do produto. null = Sem categoria.
     * O valor tem de ser o nome de uma categoria da
     * própria loja (validado no router).
     */
    category: varchar("category", {
      length: 80,
    }),

    status: productStatusEnum("status").notNull().default("draft"),

    /*
     * Produto em destaque (Visibilidade). Marcado no painel
     * e exposto no catálogo público. false = sem destaque.
     */
    featured: boolean("featured").notNull().default(false),

    imageUrl: text("imageUrl"),

    imageKeys: text("imageKeys").array().notNull().default([]),

    options: jsonb("options")
      .$type<
        {
          name: string;
          values: string[];
        }[]
      >()
      .notNull()
      .default([]),

    /*
     * Preço/stock/SKU por combinação de opções (variantes).
     * Linhas alinhadas com `options` — ver alignProductVariants
     * em server/routers.ts.
     */
    variants: jsonb("variants")
      .$type<ProductVariant[]>()
      .notNull()
      .default([]),

    createdAt: timestamp("createdAt", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updatedAt", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => [
    /*
     * Índice de desempenho (migração 0022): quase todas as
     * consultas de produtos filtram por loja — listagens do
     * dashboard, storefront público, contagens de uso e
     * agregações do resumo.
     */
    index("products_store_id_idx").on(table.storeId),
  ]
);

/* ============================================================
   STORE CODE REDEMPTIONS (código promocional)
   ============================================================ */

/*
 * Registos de uso do código promocional.
 *
 * Quando uma loja utiliza o código de OUTRA loja:
 *   - dono do código:   +STORE_CODE_OWNER_REWARD em
 *                       commissionCredit (histórico) E em
 *                       creditMzn (crédito atual);
 *   - loja que usou:    +STORE_CODE_USER_REWARD em creditMzn.
 *
 * Um uso por loja (storeId único) — o campo de inserir
 * código desaparece depois. O código do dono continua
 * utilizável por várias outras lojas.
 */
export const storeCodeRedemptions = pgTable(
  "store_code_redemptions",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),

    /* Loja que utilizou o código (recebe a recompensa de uso). */
    storeId: varchar("storeId", {
      length: 64,
    }).notNull(),

    /* Código promocional utilizado (de outra loja). */
    usedStoreCode: varchar("usedStoreCode", {
      length: 16,
    }).notNull(),

    /* Loja dona do código (recebe a recompensa de comissão). */
    ownerStoreId: varchar("ownerStoreId", {
      length: 64,
    }),

    /* Recompensas registadas no momento do uso (créditos). */
    ownerRewardCredits: integer("ownerRewardCredits").notNull().default(0),

    userRewardCredits: integer("userRewardCredits").notNull().default(0),

    createdAt: timestamp("createdAt", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),
  },
  table => [
    /* Uma loja usa no máximo um código — nunca duplicar. */
    uniqueIndex("store_code_redemptions_store_unique").on(table.storeId),

    index("store_code_redemptions_owner_idx").on(table.ownerStoreId),
  ]
);

/* ============================================================
   TYPES
   ============================================================ */

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export type Store = typeof stores.$inferSelect;

export type StoreApplication = typeof storeApplications.$inferSelect;

export type InsertStoreApplication = typeof storeApplications.$inferInsert;

export type Product = typeof products.$inferSelect;

export type InsertProduct = typeof products.$inferInsert;

export type StoreCategory = typeof storeCategories.$inferSelect;

export type InsertStoreCategory = typeof storeCategories.$inferInsert;

export type MarketFeature = typeof marketFeatures.$inferSelect;

export type InsertMarketFeature = typeof marketFeatures.$inferInsert;

export type StoreMarketFeature = typeof storeMarketFeatures.$inferSelect;

export type InsertStoreMarketFeature = typeof storeMarketFeatures.$inferInsert;

export type StoreCodeRedemption = typeof storeCodeRedemptions.$inferSelect;

export type InsertStoreCodeRedemption =
  typeof storeCodeRedemptions.$inferInsert;

export type MarketCategory = (typeof marketCategoryEnum.enumValues)[number];

export type MarketFeatureStatus =
  (typeof marketFeatureStatusEnum.enumValues)[number];
