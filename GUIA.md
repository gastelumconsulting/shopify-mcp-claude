# Guía de instalación paso a paso

### Conecta tu tienda Shopify con Claude — sin saber programar

**Tiempo:** ~20 minutos · **Nivel:** principiante · **Coste:** 0 €

Al terminar podrás escribirle a Claude cosas como *"crea una colección de verano
con un 15% de descuento"* y lo hará en tu tienda real, en segundos.

---

## Lo que necesitas

- Una tienda Shopify (cualquier plan, incluido el de desarrollo gratuito)
- Un ordenador Mac o Windows
- [Claude Desktop](https://claude.ai/download) instalado
- 20 minutos

---

# PARTE 1 — Crea el token de acceso de Shopify *(5 min)*

Claude necesita una "llave" para entrar a tu tienda. En Shopify se crea con una
app personalizada.

1. Entra a tu tienda: `https://TU-TIENDA.myshopify.com/admin`
2. Abajo a la izquierda → **Configuración** (⚙️)
3. **Apps y canales de venta** → botón **Desarrollar apps**
4. Acepta el aviso → **Permitir desarrollo de apps personalizadas**
5. **Crear una app** → ponle un nombre (p. ej. `Claude MCP`) → **Crear app**
6. Pestaña **Configuración** → sección **Ámbitos de acceso de la API de administrador**.
   Activa estos 3 permisos:

   | Permiso | Para qué |
   |---|---|
   | `read_products` | Leer productos y colecciones |
   | `write_products` | Crear/editar productos, colecciones y descuentos |
   | `read_orders` | Ver pedidos (resumen de ventas) |

7. **Guardar**
8. Pestaña **Instalación de la API** → **Instalar app**
9. **Mostrar token de acceso** y **cópialo ya** — Shopify solo lo enseña una vez.
   Tiene esta forma: `shpat_xxxxxxxxxxxxxxxxxxxx`

> 🔒 Este token no da acceso a datos de pago ni contraseñas de tus clientes.
> Puedes revocarlo desde Shopify cuando quieras.

---

# PARTE 2 — Instala Node.js *(3 min, si no lo tienes)*

Node.js es el motor que ejecuta el servidor de conexión.

1. Abre la **Terminal** (Mac) o **PowerShell** (Windows) y escribe:
   ```
   node --version
   ```
2. Si sale `v18` o superior → ya lo tienes, salta a la Parte 3.
3. Si da error → descárgalo en **[nodejs.org](https://nodejs.org)** (botón **LTS**),
   instálalo, cierra y reabre la Terminal.

---

# PARTE 3 — Descarga este repositorio *(2 min)*

**Opción fácil (sin git):**
1. En la página de GitHub de este repo → botón verde **Code** → **Download ZIP**
2. Descomprime el ZIP donde quieras (p. ej. tu carpeta de inicio)

**Opción con git:**
```
git clone https://github.com/gastelumconsulting/shopify-mcp-claude.git
```

Después, instala las dependencias. En la Terminal, entra en la carpeta y ejecuta:
```
cd ruta/a/shopify-mcp-claude
npm install
```

> 📌 Apunta la **ruta absoluta** de la carpeta — la necesitas en la Parte 4.
> En Mac la ves con el comando `pwd`. Ejemplo: `/Users/tunombre/shopify-mcp-claude`

---

# PARTE 4 — Conecta Claude Desktop *(5 min)*

Hay que decirle a Claude Desktop dónde está el servidor.

1. Abre el archivo de configuración de Claude:
   - **Mac:** Finder → menú **Ir → Ir a la carpeta…** → pega
     `~/Library/Application Support/Claude/` → abre `claude_desktop_config.json`
   - **Windows:** pulsa `Win + R` → escribe `%APPDATA%\Claude\` →
     abre `claude_desktop_config.json`
   - Si el archivo no existe, créalo con ese nombre exacto.

2. Pega dentro el bloque `shopify` (mira `claude_desktop_config.example.json`).
   Si el archivo estaba vacío, déjalo así:

   ```json
   {
     "mcpServers": {
       "shopify": {
         "command": "node",
         "args": ["/RUTA/ABSOLUTA/A/shopify-mcp-claude/shopify-mcp-server.js"],
         "env": {
           "SHOPIFY_STORE_URL": "https://tu-tienda.myshopify.com",
           "SHOPIFY_ACCESS_TOKEN": "shpat_pega-aqui-tu-token"
         }
       }
     }
   }
   ```

3. Cambia los 3 valores:
   - **ruta de `args`** → la ruta real de la carpeta + `/shopify-mcp-server.js`
     (en Windows usa dobles barras: `C:\\Users\\...\\shopify-mcp-server.js`)
   - **`SHOPIFY_STORE_URL`** → la URL de tu tienda, sin barra final
   - **`SHOPIFY_ACCESS_TOKEN`** → el token de la Parte 1

4. Guarda el archivo.

5. **Cierra Claude Desktop del todo** (`Cmd+Q` en Mac / clic derecho en el icono →
   Salir en Windows) y vuelve a abrirlo. *No basta con cerrar la ventana.*

---

# PARTE 5 — Comprueba que funciona *(2 min)*

Abre un chat nuevo en Claude Desktop y escribe:

```
Dame un resumen de mi tienda Shopify
```

Si responde con los datos reales de tu tienda → **¡funciona!** 🎉
La primera vez te pedirá permiso para usar la herramienta → **Permitir**.

Prueba más cosas:
```
¿Qué colecciones tengo y cuántos productos tiene cada una?
```
```
Busca los productos que llevan más tiempo sin reseñas y escríbeme
un asunto de email para pedir feedback a quien los compró.
```

---

## Problemas frecuentes

**No aparecen las herramientas de Shopify.**
Casi siempre es la ruta del archivo. Comprueba que la ruta de `args` es absoluta
y correcta, que ejecutaste `npm install`, y que cerraste y reabriste Claude
Desktop por completo.

**"Faltan variables de entorno".**
Revisa que `SHOPIFY_STORE_URL` y `SHOPIFY_ACCESS_TOKEN` están bien escritos
dentro de `env`, sin espacios de más.

**Error de JSON al abrir Claude.**
El `claude_desktop_config.json` tiene una coma o una llave mal. Pega el contenido
en [jsonlint.com](https://jsonlint.com) para encontrar el fallo.

**¿Es seguro?**
Sí. El token solo accede a productos, colecciones y pedidos. No toca datos de
pago ni contraseñas. Puedes revocarlo en Shopify cuando quieras.

---

¿Te has atascado o lo quieres para WooCommerce / PrestaShop?
**[AutomatizaPyme](https://automatizapyme.com)** te ayuda.
