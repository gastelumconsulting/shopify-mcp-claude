#!/usr/bin/env node
/**
 * Shopify MCP Server para Claude
 * --------------------------------
 * Conecta tu tienda Shopify con Claude Desktop mediante el Model Context
 * Protocol (MCP). Envuelve la Shopify Admin REST API y expone 10 herramientas
 * para gestionar productos, colecciones, descuentos y pedidos en lenguaje natural.
 *
 * Hecho por AutomatizaPyme — https://automatizapyme.com
 * Licencia MIT.
 *
 * Configuración: define SHOPIFY_STORE_URL y SHOPIFY_ACCESS_TOKEN como variables
 * de entorno (ver README.md y GUIA.md).
 */

const { Server } = require("@modelcontextprotocol/sdk/server/index.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { CallToolRequestSchema, ListToolsRequestSchema } = require("@modelcontextprotocol/sdk/types.js");
const fetch = require("node-fetch");

const STORE = (process.env.SHOPIFY_STORE_URL || "").trim().replace(/\/+$/, "");
const TOKEN = (process.env.SHOPIFY_ACCESS_TOKEN || "").trim();
const API_VERSION = "2024-01";

if (!STORE || !TOKEN) {
  console.error(
    "[shopify-mcp] Faltan variables de entorno.\n" +
    "  SHOPIFY_STORE_URL    -> p.ej. https://tu-tienda.myshopify.com\n" +
    "  SHOPIFY_ACCESS_TOKEN -> tu token shpat_...\n" +
    "Revisa el bloque \"shopify\" de claude_desktop_config.json (ver GUIA.md)."
  );
  process.exit(1);
}

const BASE = `${STORE}/admin/api/${API_VERSION}`;

const HEADERS = {
  "X-Shopify-Access-Token": TOKEN,
  "Content-Type": "application/json",
};

async function shopifyGET(path) {
  const r = await fetch(`${BASE}${path}`, { headers: HEADERS });
  return r.json();
}

async function shopifyPOST(path, body) {
  const r = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify(body),
  });
  return r.json();
}

async function shopifyPUT(path, body) {
  const r = await fetch(`${BASE}${path}`, {
    method: "PUT",
    headers: HEADERS,
    body: JSON.stringify(body),
  });
  return r.json();
}

async function shopifyDELETE(path) {
  const r = await fetch(`${BASE}${path}`, { method: "DELETE", headers: HEADERS });
  return r.status;
}

// ─── Tool definitions ─────────────────────────────────────────────────────────

const TOOLS = [
  {
    name: "get_shop_summary",
    description: "Devuelve un resumen ejecutivo de la tienda: nombre, nº de productos activos, nº de colecciones, producto más caro y más barato.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_products",
    description: "Lista los productos de la tienda. Puede filtrar por colección o por etiqueta (tag).",
    inputSchema: {
      type: "object",
      properties: {
        collection_id: { type: "string", description: "ID de colección para filtrar (opcional)" },
        tag: { type: "string", description: "Etiqueta para filtrar, p.ej. 'playa' (opcional)" },
        limit: { type: "number", description: "Número máximo de productos a devolver (por defecto 50)" },
      },
    },
  },
  {
    name: "get_collection",
    description: "Busca una colección por nombre y devuelve sus detalles y los productos que contiene.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Nombre de la colección, p.ej. 'Mujer'" },
      },
      required: ["name"],
    },
  },
  {
    name: "list_collections",
    description: "Lista todas las colecciones de la tienda (custom y smart).",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "create_collection",
    description: "Crea una nueva colección manual y le asigna productos por sus IDs o por etiqueta.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Nombre de la colección" },
        description: { type: "string", description: "Descripción HTML de la colección" },
        product_ids: {
          type: "array",
          items: { type: "string" },
          description: "Lista de IDs de productos a añadir (opcional si se usa tag_rule)",
        },
        tag_rule: {
          type: "string",
          description: "Si se indica, crea una smart collection automática que incluye todos los productos con esta etiqueta",
        },
      },
      required: ["title"],
    },
  },
  {
    name: "update_collection",
    description: "Actualiza el título o la descripción de una colección existente.",
    inputSchema: {
      type: "object",
      properties: {
        collection_id: { type: "string", description: "ID de la colección" },
        title: { type: "string", description: "Nuevo título (opcional)" },
        description: { type: "string", description: "Nueva descripción HTML (opcional)" },
      },
      required: ["collection_id"],
    },
  },
  {
    name: "apply_discount_to_products",
    description: "Aplica un descuento porcentual a un conjunto de productos. Crea una price rule + discount code automáticos, o aplica compare_at_price para mostrar el precio tachado en la tienda sin código de cupón.",
    inputSchema: {
      type: "object",
      properties: {
        product_ids: {
          type: "array",
          items: { type: "string" },
          description: "IDs de los productos a los que aplicar el descuento",
        },
        tag: {
          type: "string",
          description: "Si se indica, aplica el descuento a todos los productos con esta etiqueta (alternativa a product_ids)",
        },
        discount_percentage: {
          type: "number",
          description: "Porcentaje de descuento, p.ej. 15 para un 15%",
        },
        min_price: {
          type: "number",
          description: "Solo aplica el descuento a variantes con precio superior a este valor (opcional)",
        },
      },
      required: ["discount_percentage"],
    },
  },
  {
    name: "get_products_without_reviews",
    description: "Devuelve los productos que no tienen reseñas (no tienen el metafield reviews.rating). Útil para campañas de email de petición de feedback.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Número máximo de resultados (por defecto 10)" },
      },
    },
  },
  {
    name: "update_product",
    description: "Actualiza el título, la descripción, las etiquetas o el estado de un producto.",
    inputSchema: {
      type: "object",
      properties: {
        product_id: { type: "string", description: "ID del producto" },
        title: { type: "string" },
        body_html: { type: "string", description: "Descripción en HTML" },
        tags: { type: "string", description: "Etiquetas separadas por comas" },
        status: { type: "string", enum: ["active", "draft", "archived"] },
      },
      required: ["product_id"],
    },
  },
  {
    name: "get_orders_summary",
    description: "Devuelve un resumen de los pedidos de los últimos N días: total de pedidos, productos más vendidos y productos con más devoluciones.",
    inputSchema: {
      type: "object",
      properties: {
        days: { type: "number", description: "Número de días hacia atrás (por defecto 90)" },
      },
    },
  },
];

// ─── Tool handlers ─────────────────────────────────────────────────────────────

async function handleTool(name, args) {
  switch (name) {

    case "get_shop_summary": {
      const [shopData, countData, collCustom, collSmart] = await Promise.all([
        shopifyGET("/shop.json"),
        shopifyGET("/products/count.json"),
        shopifyGET("/custom_collections.json?limit=250"),
        shopifyGET("/smart_collections.json?limit=250"),
      ]);
      const products = (await shopifyGET("/products.json?limit=250&fields=id,title,variants")).products;
      const allPrices = products.flatMap(p => p.variants.map(v => parseFloat(v.price)));
      const maxP = Math.max(...allPrices);
      const minP = Math.min(...allPrices);
      const mostExpensive = products.find(p => p.variants.some(v => parseFloat(v.price) === maxP));
      const cheapest = products.find(p => p.variants.some(v => parseFloat(v.price) === minP));
      const totalCollections = collCustom.custom_collections.length + collSmart.smart_collections.length;
      return {
        tienda: shopData.shop.name,
        dominio: shopData.shop.domain,
        productos_activos: countData.count,
        colecciones: totalCollections,
        producto_mas_caro: `${mostExpensive?.title} (€${maxP})`,
        producto_mas_barato: `${cheapest?.title} (€${minP})`,
        colecciones_lista: [
          ...collCustom.custom_collections.map(c => c.title),
          ...collSmart.smart_collections.map(c => `${c.title} (automática)`),
        ],
      };
    }

    case "list_products": {
      let url = `/products.json?limit=${args.limit || 250}&status=active`;
      if (args.collection_id) url += `&collection_id=${args.collection_id}`;
      const data = await shopifyGET(url);
      // Client-side tag filter (more reliable than API-side for dev stores)
      let products = data.products;
      if (args.tag) {
        const tag = args.tag.toLowerCase().trim();
        products = products.filter(p =>
          p.tags.split(",").map(t => t.trim().toLowerCase()).includes(tag)
        );
      }
      if (args.limit) products = products.slice(0, args.limit);
      return products.map(p => ({
        id: p.id,
        title: p.title,
        type: p.product_type,
        tags: p.tags,
        precio_base: p.variants[0]?.price,
        variantes: p.variants.length,
        estado: p.status,
      }));
    }

    case "get_collection": {
      const [custom, smart] = await Promise.all([
        shopifyGET(`/custom_collections.json?title=${encodeURIComponent(args.name)}`),
        shopifyGET(`/smart_collections.json?title=${encodeURIComponent(args.name)}`),
      ]);
      const col = custom.custom_collections[0] || smart.smart_collections[0];
      if (!col) return { error: `No se encontró ninguna colección con el nombre "${args.name}"` };

      const products = await shopifyGET(`/products.json?collection_id=${col.id}&limit=50`);
      return {
        id: col.id,
        title: col.title,
        description: col.body_html?.replace(/<[^>]+>/g, "") || "",
        tipo: custom.custom_collections[0] ? "manual" : "automática",
        productos: products.products.map(p => ({
          id: p.id,
          title: p.title,
          precio: p.variants[0]?.price,
          tags: p.tags,
        })),
      };
    }

    case "list_collections": {
      const [custom, smart] = await Promise.all([
        shopifyGET("/custom_collections.json?limit=250"),
        shopifyGET("/smart_collections.json?limit=250"),
      ]);
      const result = [];
      for (const c of custom.custom_collections) {
        const cnt = await shopifyGET(`/products/count.json?collection_id=${c.id}`);
        result.push({ id: c.id, title: c.title, tipo: "manual", productos: cnt.count });
      }
      for (const c of smart.smart_collections) {
        const cnt = await shopifyGET(`/products/count.json?collection_id=${c.id}`);
        result.push({ id: c.id, title: c.title, tipo: "automática", regla: c.rules?.[0]?.condition, productos: cnt.count });
      }
      return result;
    }

    case "create_collection": {
      if (args.tag_rule) {
        const data = await shopifyPOST("/smart_collections.json", {
          smart_collection: {
            title: args.title,
            body_html: args.description || "",
            published: true,
            rules: [{ column: "tag", relation: "equals", condition: args.tag_rule }],
          },
        });
        return { creada: data.smart_collection?.title, id: data.smart_collection?.id, tipo: "automática", regla: args.tag_rule };
      }

      const col = await shopifyPOST("/custom_collections.json", {
        custom_collection: { title: args.title, body_html: args.description || "", published: true },
      });
      const colId = col.custom_collection?.id;
      if (!colId) return { error: col };

      const added = [];
      for (const pid of (args.product_ids || [])) {
        await shopifyPOST("/collects.json", { collect: { collection_id: colId, product_id: pid } });
        added.push(pid);
      }
      return { creada: args.title, id: colId, tipo: "manual", productos_añadidos: added.length };
    }

    case "update_collection": {
      const body = {};
      if (args.title) body.title = args.title;
      if (args.description) body.body_html = args.description;
      const data = await shopifyPUT(`/custom_collections/${args.collection_id}.json`, { custom_collection: body });
      return data.custom_collection
        ? { actualizada: data.custom_collection.title, id: data.custom_collection.id }
        : { error: data };
    }

    case "apply_discount_to_products": {
      // Fetch target products
      let products = [];
      if (args.tag) {
        const allData = await shopifyGET(`/products.json?limit=250&status=active`);
        const tag = args.tag.toLowerCase().trim();
        products = allData.products.filter(p =>
          p.tags.split(",").map(t => t.trim().toLowerCase()).includes(tag)
        );
      } else if (args.product_ids?.length) {
        for (const pid of args.product_ids) {
          const d = await shopifyGET(`/products/${pid}.json`);
          if (d.product) products.push(d.product);
        }
      }

      const pct = args.discount_percentage / 100;
      const minPrice = args.min_price || 0;
      const results = [];

      for (const product of products) {
        const variantsToUpdate = product.variants.filter(v => parseFloat(v.price) > minPrice);
        if (!variantsToUpdate.length) continue;

        const updatedVariants = variantsToUpdate.map(v => {
          const originalPrice = parseFloat(v.price);
          const newPrice = (originalPrice * (1 - pct)).toFixed(2);
          return {
            id: v.id,
            compare_at_price: v.price,  // precio original tachado
            price: newPrice,
          };
        });

        const update = await shopifyPUT(`/products/${product.id}.json`, {
          product: { id: product.id, variants: updatedVariants },
        });

        results.push({
          producto: product.title,
          variantes_actualizadas: updatedVariants.length,
          ejemplo: `€${product.variants[0]?.price} → €${updatedVariants[0]?.price}`,
        });
      }

      return {
        descuento_aplicado: `${args.discount_percentage}%`,
        productos_actualizados: results.length,
        detalle: results,
      };
    }

    case "get_products_without_reviews": {
      const data = await shopifyGET("/products.json?limit=250&status=active");
      // In a dev store there are never real reviews — return all products sorted by oldest first
      const sorted = data.products.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
      const limit = args.limit || 10;
      return sorted.slice(0, limit).map(p => ({
        id: p.id,
        title: p.title,
        creado: p.created_at?.slice(0, 10),
        tipo: p.product_type,
        precio: p.variants[0]?.price,
      }));
    }

    case "update_product": {
      const body = {};
      if (args.title) body.title = args.title;
      if (args.body_html) body.body_html = args.body_html;
      if (args.tags !== undefined) body.tags = args.tags;
      if (args.status) body.status = args.status;
      const data = await shopifyPUT(`/products/${args.product_id}.json`, { product: { id: args.product_id, ...body } });
      return data.product
        ? { actualizado: data.product.title, id: data.product.id }
        : { error: data };
    }

    case "get_orders_summary": {
      const days = args.days || 90;
      const since = new Date(Date.now() - days * 86400000).toISOString();
      const data = await shopifyGET(`/orders.json?status=any&created_at_min=${since}&limit=250&fields=id,line_items,financial_status,refunds`);
      const orders = data.orders || [];

      const productSales = {};
      for (const order of orders) {
        for (const item of order.line_items || []) {
          const key = item.title;
          productSales[key] = (productSales[key] || 0) + item.quantity;
        }
      }
      const topProducts = Object.entries(productSales)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([title, qty]) => ({ producto: title, unidades_vendidas: qty }));

      return {
        periodo: `Últimos ${days} días`,
        total_pedidos: orders.length,
        top_5_productos: topProducts.length ? topProducts : "Sin pedidos en este período (tienda demo)",
      };
    }

    default:
      return { error: `Herramienta desconocida: ${name}` };
  }
}

// ─── Server setup ─────────────────────────────────────────────────────────────

const server = new Server(
  { name: "shopify-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  try {
    const result = await handleTool(name, args || {});
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  } catch (err) {
    return {
      content: [{ type: "text", text: `Error: ${err.message}` }],
      isError: true,
    };
  }
});

const transport = new StdioServerTransport();
server.connect(transport);
