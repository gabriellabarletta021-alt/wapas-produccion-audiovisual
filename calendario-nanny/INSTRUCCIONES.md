# Calendario compartido: niñera + familia

Una página web sencilla donde la familia y la niñera agregan sus eventos en un mismo calendario.

- **Solo la niñera necesita una cuenta de Google.** La familia abre un link y listo: no se crea ninguna cuenta.
- Los eventos de la familia salen en **azul** y los de la niñera en **naranja**.
- Se pueden poner eventos de **todo el día** o con hora, que **se repiten cada semana**, y con **notas**.
- Está en **español e inglés** (botón ES/EN arriba).
- Se puede proteger con un **código de acceso** y mandar **un correo de aviso** cada vez que alguien agrega algo.
- Los datos quedan guardados en una hoja de Google Sheets que solo ve la niñera.

Instalarla toma unos 10 minutos y **es mejor hacerlo desde un computador**.

> **Camino más fácil:** usa el archivo `Calendario-todo-en-uno.gs`, que trae todo en un solo archivo. Abre **https://script.google.com/create**, pega ese código reemplazando el que hay, guarda y sigue desde el **Paso 3**. No necesitas crear la hoja de Google: los datos se guardan en una hoja "… - datos" que se crea sola en tu Drive.

---

## Paso 1: Crear la hoja de Google

1. Entra a **https://sheets.new** con tu cuenta de Google. Se abre una hoja nueva.
2. Arriba a la izquierda, cambia el nombre "Hoja de cálculo sin título" por **Calendario Nanny**.

## Paso 2: Pegar el código

1. En el menú de la hoja, abre **Extensiones → Apps Script**. Se abre una pestaña nueva.
2. Verás un archivo llamado **Código.gs** con un poco de texto. **Borra todo** ese texto.
3. Abre el archivo **`Code.gs`** de esta carpeta, copia **todo** su contenido y pégalo ahí.
4. Arriba de ese código está la parte **CONFIG**. Cambia solo lo que está entre comillas:
   - `NANNY_NAME`: tu nombre, por ejemplo `'Laura'`.
   - `FAMILY_NAME`: por ejemplo `'Familia Smith'`.
   - `APP_TITLE`: el título de la página.
   - `PIN`: un código para entrar, por ejemplo `'2468'`. Déjalo como `''` si no quieres código.
   - `NOTIFY_EMAILS`: los correos que reciben un aviso cuando alguien agrega un evento, por ejemplo `['laura@gmail.com', 'mom@gmail.com']`. Déjalo como `[]` si no quieres avisos.
5. A la izquierda, junto a "Archivos", toca el **+** y elige **HTML**. Escribe el nombre **Index** (con I mayúscula, sin ".html") y presiona Enter.
6. Borra lo que trae ese archivo, abre el archivo **`Index.html`** de esta carpeta, copia **todo** su contenido y pégalo ahí.
7. Guarda con el ícono del disquete 💾 (o Ctrl+S / Cmd+S).

## Paso 3: Publicar la página

1. Arriba a la derecha, abre **Implementar → Nueva implementación**.
2. Junto a "Seleccionar tipo", toca el engranaje ⚙️ y elige **Aplicación web**.
3. Llena así:
   - **Ejecutar como:** *Yo (tu correo)*
   - **Quién tiene acceso:** *Cualquier persona*
4. Toca **Implementar**.
5. Google pide permisos: toca **Autorizar acceso** y elige tu cuenta.
   - Si sale el aviso **"Google no verificó esta app"**, es normal: la app la hiciste tú. Toca **Configuración avanzada** y luego **Ir a Calendario Nanny (no seguro)**. Después toca **Permitir**.
6. Copia la **URL de la aplicación web** (termina en `/exec`). **Ese es el link del calendario.**

## Paso 4: Compartirlo

1. Mándale el link a la familia por WhatsApp. Si pusiste un código, mándales también el código.
2. La primera vez que cada persona abre el link, la página pregunta **"¿Quién eres?"**: Familia o tu nombre. Así cada uno agrega sus eventos con su color.
3. Recomendado: en el celular, abre el link y toca **Compartir → Agregar a pantalla de inicio** (iPhone) o **⋮ → Agregar a la pantalla principal** (Android). Queda como una app.

---

## Cómo se usa

- **Agregar:** el botón negro **+ Agregar evento**. Escribe qué es, elige de quién es, la fecha y la hora (o "Todo el día").
- **Algo de todas las semanas** (por ejemplo, natación los martes): marca **Repetir cada semana** y elige hasta qué fecha.
- **Ver un día:** toca el día en el calendario y abajo aparecen sus eventos.
- **Cambiar o borrar:** toca el evento. Si se repite, puedes borrar solo ese día o todas las semanas.
- **Para tus compromisos personales:** no hace falta poner detalles. Basta con algo como **"No disponible"** o **"Cita personal"**.
- La página se actualiza sola cada minuto, y también cuando vuelves a abrirla.

## Bueno saber

- Arriba de la página Google muestra una barra que dice *"Esta aplicación la creó un usuario de Google Apps Script"*. Es normal y no se puede quitar.
- **Privacidad:** solo entra quien tenga el link (y el código, si pusiste uno). La hoja de Google con los datos es privada tuya. No la compartas.
- **Si cambias algo del código** (por ejemplo, el código de acceso): guarda, abre **Implementar → Administrar implementaciones**, toca el lápiz ✏️, en "Versión" elige **Nueva versión** y toca **Implementar**. El link sigue siendo el mismo.
- Con `Index.html` abierto en el navegador, sin Google, la página funciona en **modo de prueba**: los eventos se guardan solo en ese dispositivo. Sirve para mirarla antes de instalarla.
