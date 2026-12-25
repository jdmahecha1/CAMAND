# CAMAND: catálogo mayorista

Página de catálogo para una distribuidora de alimentos: 191 productos en 9 categorías, con búsqueda y cotización por WhatsApp. Está hecha con HTML, CSS y JavaScript, sin frameworks ni compilación.

![Portada del catálogo de CAMAND](docs/inicio.jpg)

## Qué hace

- **Catálogo por categorías:** una barra con la cantidad de productos de cada una, que lleva directo a su sección.
- **Búsqueda:** muestra resultados desde la segunda letra.
- **Cotización:** cada producto abre WhatsApp con el mensaje ya escrito, y el formulario de contacto arma el suyo con los datos del cliente.
- **Fotos ampliadas:** cada producto se puede ver en grande.
- **Celular:** menú propio y diseño adaptable.

![Catálogo con la barra de categorías](docs/catalogo.jpg)

## Cómo está hecho

| Archivo | Qué contiene |
|---|---|
| `index.html` | La estructura de la página y una política de seguridad de contenido (CSP) que solo permite scripts propios |
| `assets/js/data.js` | Las categorías y los productos, separados del código |
| `assets/js/app.js` | Catálogo, búsqueda, navegación, visor de fotos y formulario |
| `assets/css/style.css` | Los estilos |

Los textos que entran a la página desde JavaScript pasan por una función que escapa el HTML.

## Abrirla

Descarga el repositorio y abre `index.html` en el navegador.

## Relación con el sistema de ventas

Esta es la vitrina. El sistema completo, con panel de administración, inventario y pedidos, está en [camand-sistema-ventas](https://github.com/jdmahecha1/camand-sistema-ventas).
