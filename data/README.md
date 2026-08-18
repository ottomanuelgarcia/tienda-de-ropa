Coloca aquí el Excel original como `products.xlsx` y ejecuta:

npm run import:products

El importador detecta encabezados habituales en español/inglés (SKU, nombre, categoría, precio, stock, tallas, colores, imagen, etc.). Si tu Excel usa columnas distintas, añade el alias en `scripts/import-products.mjs`.
