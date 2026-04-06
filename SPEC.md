# Especificación: Tienda de Bijoutería y Pulseras

## 1. Overview
- **Nombre**: Tienda de Bijoutería (configurable)
- **Tipo**: E-commerce simple con catálogo y pedidos por WhatsApp
- **Usuario objetivo**: Venta directa de artesanías - cliente recibe pedido por WhatsApp

## 2. Estructura

### Pages
- **index.html**: Portada con slideshow/banner + categorías
- **shop.html**: Catálogo completo con filtros por categoría
- **product.html**: Detalle de producto
- **cart.html**: Carrito de compras
- **admin.html**: Panel de administración (protegido con contraseña simple)

### Categorías (ejemplo inicial)
- Pulseras
- Collares
- Aretes
- Dijes
- Conjuntos

## 3. Funcionalidades

### Cliente
- Ver productos por categoría
- Agregar al carrito
- Enviar pedido por WhatsApp (mensaje con detalle del pedido)
- Ver productos disponibles/agotados

### Admin (panel protegido)
- Agregar/editar/eliminar productos
- Cambiar fotos (URL o upload simple)
- Marcar productos como: disponible, agotado, vendido
- Editar precio, nombre, descripción, categoría

### Datos
- Almacenamiento en localStorage (sin backend)
- Exportar/importar datos JSON para respaldo

## 4. Diseño
- Estilo artesanal, colores suaves (rosa, dorado, blanco)
- Responsive (móvil primero)
- Galería de imágenes simple

## 5. WhatsApp Integration
- Formato de mensaje: "Hola, quiero comprar: [lista de productos] - Total: $XXX"
- Número configurable en admin