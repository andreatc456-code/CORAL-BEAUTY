# Coral Beauty - Tienda virtual

Proyecto de comercio electrónico desarrollado con HTML5, CSS3, JavaScript puro, Firebase Authentication y Cloud Firestore.

## Estructura
- `index.html`: página principal y catálogo.
- `login.html`: inicio de sesión.
- `registro.html`: registro de usuarios.
- `admin.html`: panel CRUD para administradores.
- `css/styles.css`: estilos responsive.
- `js/firebase.js`: configuración de Firebase.
- `js/auth.js`: registro e inicio de sesión.
- `js/app.js`: catálogo y navegación.
- `js/productos.js`: operaciones CRUD.
- `firestore.rules`: reglas de seguridad de Firestore.

## Configuración
1. Abre Firebase Console y entra al proyecto `coral-beauty-12c47`.
2. En Authentication > Sign-in method, habilita Correo electrónico/Contraseña.
3. En Configuración del proyecto > Tus aplicaciones > aplicación web, copia la configuración del SDK.
4. Pega los valores reales de `apiKey`, `messagingSenderId` y `appId` en `js/firebase.js`. No compartas contraseñas ni claves privadas.
5. En Firestore Database > Rules, pega el contenido de `firestore.rules` y publícalo.
6. Ejecuta el proyecto con Live Server desde `index.html`.

## Crear el administrador
1. Registra tu cuenta desde `registro.html`.
2. En Firebase Console > Firestore Database > colección `usuarios`, abre el documento cuyo ID coincide con el UID de tu cuenta (Authentication > Users).
3. Cambia el campo `rol` de `usuario` a `admin`.
4. Cierra sesión e inicia sesión nuevamente. Ya podrás entrar al panel de administración.

**Importante:** nunca permitas que un formulario público elija el rol `admin`. El rol se asigna manualmente desde Firebase Console. Las reglas de Firestore también verifican el rol, no basta con ocultar botones.

## Productos
La colección debe llamarse `productos`. Cada documento utiliza:
- `nombre` (string)
- `descripcion` (string)
- `precio` (number)
- `categoria` (string: rostro, ojos, labios o accesorios)
- `imagen` (string con URL)
- `fechaCreacion` (timestamp)

Los productos pueden crearse desde el panel de administración. Para los documentos existentes, asegúrate de que los nombres de campo coincidan con los anteriores. `fechaCreacion` es recomendable para ordenar el catálogo.

## Ejecutar
Abre la carpeta en Visual Studio Code, instala/activa la extensión Live Server y selecciona `index.html` > Open with Live Server.

## Catálogo de demostración
En el panel de administración existe el botón **Cargar 5 productos de ejemplo**. Úsalo una sola vez cuando la colección `productos` esté vacía. Agrega un set de brochas, un labial, una paleta de sombras, una pestañina y un gloss, cada uno con una imagen correspondiente. Los productos se guardan en Firestore.

## Catálogo ampliado
El botón **Agregar productos de ejemplo** del panel administrativo agrega los productos que todavía no estén registrados: brochas, labiales, sombras de ojos, pestañinas, gloss, productos para el rostro, cejas y cuidado facial. No agrega nombres repetidos. Las imágenes de ejemplo usan URL externas; antes de publicar, verifica que cada fotografía cargue y que corresponda al producto. Puedes reemplazar cualquier URL por la fotografía exacta del inventario de Coral Beauty.


## Productos multimarca
El botón **Agregar productos de marcas** del panel administrador carga ejemplos de Maybelline, Vogue, Ruby Rose, NYX Professional Makeup y Trendy. Se guardan los campos `marca`, `nombre`, `categoria`, `precio`, `descripcion` e `imagen` en Firestore. Los precios son valores de demostración en COP, no cotizaciones en tiempo real. Las imágenes son ilustrativas por categoría (labios, ojos, pestañinas, rostro o brochas), no fotografías oficiales verificadas de cada empaque. Antes de publicar la tienda, reemplaza las URL por fotografías propias o autorizadas del producto y ajusta los precios a tu inventario real.
