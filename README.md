# Nafter Perú · Wireframe e-commerce

Trabajo aplicado del curso UX/UI. Web funcional multi-page del e-commerce ficticio **Nafter Perú** — regalos personalizados, flores y joyas.

**Autora:** Kathy
**Stack:** HTML + CSS + JS vanilla (sin frameworks). Carrito en `localStorage`.
**Identidad:** Playfair Display + Poppins + Allura. Paleta cálida: oro mostaza, bronce, marrón, crema, rosa polvo.

## Estructura

```
.
├── index.html                · Home
├── catalogo.html             · PLP con filtros (precio, ocasión, personalización)
├── producto.html             · PDP con personalización (cinta + mensaje)
├── carrito.html              · Carrito real en localStorage
├── checkout.html             · Pago con 6 métodos, bloque antifraude, checkbox términos
├── corporativo.html          · Landing B2B con cotización
├── nosotros.html             · Historia, misión, visión
├── seguimiento.html          · Timeline de pedido (lee último del localStorage)
├── atencion.html             · Hub FAQ + contacto
├── libro-reclamaciones.html  · Formulario INDECOPI (D.S. 011-2011-PCM)
├── privacidad.html           · Política de privacidad (Ley 29733)
├── terminos.html             · Términos y condiciones (Ley 29571)
├── devoluciones.html         · Cambios y devoluciones
├── antifraude.html           · Alertas antifraude
└── assets/
    ├── styles.css            · CSS compartida
    ├── products.js           · Catálogo de 10 productos
    └── app.js                · Carrito + render header/footer + handlers
```

## Cómo correrlo localmente

Doble click en `index.html` funciona. O para servidor local:

```bash
python -m http.server 8000
# → abrir http://localhost:8000
```

## Flujo de demo

1. Home → click categoría
2. PLP filtros (precio asc/desc, personalización, ocasión)
3. PDP → elegir cinta + mensaje → "Agregar al carrito"
4. Carrito → ajustar cantidades, cupón `NAFTER10`
5. Checkout → boleta/factura, 6 métodos pago, terms + antifraude → pagar
6. Confirmación con `NFT-XXXXXX` → Seguimiento muestra el timeline live

## Cumplimiento

- Política de privacidad bajo Ley 29733
- Términos y condiciones bajo Código del Consumidor (Ley 29571)
- Libro de Reclamaciones bajo D.S. 011-2011-PCM (INDECOPI)
- Pasarela de pago Culqi (no exponemos cuentas, no pedimos capturas por WhatsApp)
