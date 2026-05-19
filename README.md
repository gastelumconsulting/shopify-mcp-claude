<div align="center">

# 🛍️ Shopify MCP para Claude

### Gestiona tu tienda Shopify hablando con Claude en lenguaje natural

[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-22c55e.svg)](LICENSE)
[![Shopify](https://img.shields.io/badge/Shopify-Admin_API-95BF47?logo=shopify&logoColor=white)](https://shopify.dev)
[![Claude MCP](https://img.shields.io/badge/Claude-MCP-D97757?logo=anthropic&logoColor=white)](https://modelcontextprotocol.io)
[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![by AutomatizaPyme](https://img.shields.io/badge/hecho_por-AutomatizaPyme-2563eb)](https://automatizapyme.com)

**Crea colecciones, aplica descuentos, analiza tu catálogo y redacta textos**
escribiéndole a Claude como si fuera tu equipo. Sin código. Sin paneles.

[Instalación rápida](#-instalación-rápida) · [Guía paso a paso](GUIA.md) · [Las 10 herramientas](#-las-10-herramientas) · [Otras plataformas](#-tu-tienda-no-es-shopify) · [AutomatizaPyme](#-hecho-por-automatizapyme)

<br>

<a href="https://calendly.com/gastelumconsulting/sesion-gratuita-60min"><img src="https://img.shields.io/badge/Agenda_una_llamada_gratis-006BFF?style=for-the-badge&logo=calendly&logoColor=white" height="54" alt="Agenda una llamada gratis"></a>
&nbsp;&nbsp;
<a href="https://wa.me/34654485366?text=Hola%2C%20vengo%20del%20repo%20de%20Shopify%20MCP%20y%20quiero%20automatizar%20mi%20negocio"><img src="https://img.shields.io/badge/Chatea_por_WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" height="54" alt="Chatea por WhatsApp"></a>

</div>

---

## ✨ Qué es esto

Un **servidor MCP** ([Model Context Protocol](https://modelcontextprotocol.io)) que
conecta tu tienda **Shopify** con **Claude Desktop**.

Una vez configurado, le escribes a Claude en español normal y él **ejecuta cambios
reales en tu tienda**: crea colecciones, aplica descuentos, escribe descripciones,
analiza tu inventario. Lo que antes requería un desarrollador, un copywriter y
media hora de trabajo coordinado, ahora pasa en segundos.

---

## 🎬 Míralo en acción

Esto es lo que puedes escribirle a Claude una vez instalado:

> 💬 *"Crea una colección llamada **Verano 2026** con los productos etiquetados como
> `verano`, aplica un **15% de descuento** a las variantes de más de 40 € y escríbeme
> una descripción SEO de 100 palabras."*

> 💬 *"Mira qué productos llevan más tiempo **sin reseñas** y escríbeme un asunto de
> email para pedirle feedback al cliente que los compró."*

> 💬 *"Actúa como **consultor de ecommerce**: analiza mi tienda y dame 3
> recomendaciones concretas para vender más este mes."*

> 💬 *"Lanza una **flash sale**: 20% de descuento a la colección de outlet y un
> caption de Instagram con cuenta atrás."*

Claude lee tu catálogo, filtra, calcula, ejecuta y redacta — todo en orden y en
segundos. **Lo que ves en pantalla pasa de verdad en tu tienda.**

<div align="center">

**¿Quieres esto funcionando en tu propia tienda?**

<a href="https://calendly.com/gastelumconsulting/sesion-gratuita-60min"><img src="https://img.shields.io/badge/Agenda_una_llamada_gratis-006BFF?style=for-the-badge&logo=calendly&logoColor=white" height="54" alt="Agenda una llamada gratis"></a>
&nbsp;&nbsp;
<a href="https://wa.me/34654485366?text=Hola%2C%20vengo%20del%20repo%20de%20Shopify%20MCP%20y%20quiero%20automatizar%20mi%20negocio"><img src="https://img.shields.io/badge/Chatea_por_WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" height="54" alt="Chatea por WhatsApp"></a>

</div>

---

## ⚡ Instalación rápida

> ¿No eres técnico? Sigue la **[Guía paso a paso ilustrada →](GUIA.md)** (20 min, sin saber programar).

**Para usuarios con soltura en terminal:**

```bash
# 1. Clona el repo e instala dependencias
git clone https://github.com/gastelumconsulting/shopify-mcp-claude.git
cd shopify-mcp-claude
npm install

# 2. Crea un token de Shopify (Admin → Configuración → Apps → Desarrollar apps)
#    Permisos necesarios: read_products, write_products, read_orders
```

Añade este bloque a tu `claude_desktop_config.json`
(ver [`claude_desktop_config.example.json`](claude_desktop_config.example.json)):

```json
{
  "mcpServers": {
    "shopify": {
      "command": "node",
      "args": ["/ruta/absoluta/a/shopify-mcp-claude/shopify-mcp-server.js"],
      "env": {
        "SHOPIFY_STORE_URL": "https://tu-tienda.myshopify.com",
        "SHOPIFY_ACCESS_TOKEN": "shpat_tu-token-aqui"
      }
    }
  }
}
```

Reinicia Claude Desktop por completo (`Cmd+Q` y reabrir) y prueba:
*"Dame un resumen de mi tienda Shopify"*.

---

## 🧰 Las 10 herramientas

| Herramienta | Qué hace |
|---|---|
| `get_shop_summary` | Resumen ejecutivo: productos, colecciones, precio máx/mín |
| `list_products` | Lista y filtra productos por etiqueta o colección |
| `get_collection` | Detalle de una colección y los productos que contiene |
| `list_collections` | Todas las colecciones con su número de productos |
| `create_collection` | Crea colecciones manuales o automáticas por etiqueta |
| `update_collection` | Edita el título o la descripción de una colección |
| `apply_discount_to_products` | Aplica descuentos % con el precio tachado visible |
| `get_products_without_reviews` | Productos sin reseñas — ideal para campañas de feedback |
| `update_product` | Edita título, descripción, etiquetas o estado de un producto |
| `get_orders_summary` | Resumen de pedidos y productos más vendidos |

---

## 🔌 ¿Tu tienda no es Shopify?

Este repositorio conecta **Shopify**, pero la idea funciona en cualquier
plataforma de ecommerce con API. El concepto es el mismo — un conector MCP — solo
cambia la API de cada plataforma:

| Plataforma | Estado | Cómo |
|---|---|---|
| 🟢 **Shopify** | Listo | Este repositorio |
| 🟠 **WooCommerce** | Posible | WooCommerce expone una API REST (clave + secreto). Mismo concepto, otro conector. |
| 🟠 **PrestaShop** | Posible | PrestaShop tiene su Webservice API. También se puede conectar a Claude. |

> 💡 **¿Usas WooCommerce, PrestaShop u otra plataforma y quieres esto en tu
> negocio?** En **[AutomatizaPyme](https://automatizapyme.com)** desarrollamos el
> conector a medida para tu tienda.

<p align="center">
<a href="https://wa.me/34654485366?text=Hola%2C%20quiero%20conectar%20mi%20tienda%20WooCommerce%20o%20PrestaShop%20con%20Claude"><img src="https://img.shields.io/badge/Hablamos_por_WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" height="54" alt="Hablamos por WhatsApp"></a>
</p>

---

## 🔒 Seguridad

- El token de Shopify se guarda **solo en tu ordenador**, en la configuración local de Claude Desktop.
- Con los permisos recomendados (`read_products`, `write_products`, `read_orders`)
  Claude **no accede** a datos de pago, tarjetas ni contraseñas de tus clientes.
- El token **nunca** se sube a este repositorio (`.env` está en `.gitignore`).
- Puedes **revocar** el token desde Shopify en cualquier momento.

---

## ❓ Preguntas frecuentes

<details>
<summary><b>No aparecen las herramientas de Shopify en Claude</b></summary><br>

Casi siempre es la ruta del archivo. Comprueba que la ruta en `args` es **absoluta**
y correcta, que ejecutaste `npm install`, y que cerraste y reabriste Claude Desktop
**por completo** (`Cmd+Q`, no solo cerrar la ventana).
</details>

<details>
<summary><b>¿Necesito saber programar?</b></summary><br>

No. La <a href="GUIA.md">guía paso a paso</a> está pensada para personas sin
conocimientos técnicos. Son 20 minutos, una sola vez.
</details>

<details>
<summary><b>¿Funciona con el plan gratuito de Shopify?</b></summary><br>

Sí. Funciona con cualquier plan, incluido el de tiendas de desarrollo.
</details>

<details>
<summary><b>¿Claude puede cobrar a mis clientes o borrar mi tienda?</b></summary><br>

No. Los permisos recomendados solo permiten leer y gestionar el catálogo, las
colecciones y un resumen de pedidos. No incluyen pagos ni administración de la cuenta.
</details>

---

## 🚀 Hecho por AutomatizaPyme

<div align="center">

### Automatización e Inteligencia Artificial para PYMEs

</div>

En **AutomatizaPyme** ayudamos a pequeñas y medianas empresas de España y
Latinoamérica a trabajar mejor con tecnología que antes solo estaba al alcance de
las grandes. Este repositorio es un ejemplo de lo que se puede hacer hoy.

**Lo que hacemos:**

- 🤖 **Integraciones de IA a medida** — conecta tus herramientas (Shopify, WooCommerce, CRMs, ERPs) con asistentes de IA
- ⚙️ **Automatización de procesos** — elimina el trabajo repetitivo con n8n, Make y flujos a medida
- 💬 **Agentes y asistentes con IA** — atención al cliente, ventas y operaciones automatizadas
- 📈 **Consultoría** — te ayudamos a detectar qué automatizar primero para ganar tiempo y dinero

<div align="center">

### ¿Quieres llevar esto a tu negocio?

<a href="https://calendly.com/gastelumconsulting/sesion-gratuita-60min"><img src="https://img.shields.io/badge/Agenda_una_llamada_gratis-006BFF?style=for-the-badge&logo=calendly&logoColor=white" height="54" alt="Agenda una llamada gratis"></a>
&nbsp;&nbsp;
<a href="https://wa.me/34654485366?text=Hola%2C%20vengo%20del%20repo%20de%20Shopify%20MCP%20y%20quiero%20automatizar%20mi%20negocio"><img src="https://img.shields.io/badge/Chatea_por_WhatsApp-25D366?style=for-the-badge&logo=whatsapp&logoColor=white" height="54" alt="Chatea por WhatsApp"></a>

🌐 **[automatizapyme.com](https://automatizapyme.com)**

</div>

---

## 📄 Licencia

[MIT](LICENSE) — úsalo, modifícalo y compártelo libremente.

<div align="center">

---

Si este proyecto te resulta útil, deja una ⭐ — ayuda a que llegue a más gente.

**Hecho con ❤️ por [AutomatizaPyme](https://automatizapyme.com)**

</div>
