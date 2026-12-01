# 🌸 Baby Shower de Elenna — Lista de regalos

Página estática (GitHub Pages) donde los invitados reservan un regalo para que nadie lo repita.
Las reservas se guardan en una hoja de Google Sheets que la familia puede ver y editar.

## Estructura
```
index.html        Página
styles.css        Estilos (bosque encantado, rosa y dorado)
app.js            Lógica (lista, filtros, reservas, cuenta regresiva)
config.js         ⚙️ Datos del evento + URL del backend
gifts.js          Lista de regalos para el modo demo
assets/           Imágenes
apps-script/Code.gs  Backend en Google Apps Script
```

## Publicar en https://BabyShowerDeElenna.github.io
El backend (Google Sheets) ya está configurado y su URL está en `config.js`.

1. Con tu cuenta **personal** de GitHub, crea una organización gratis: https://github.com/account/organizations/new?plan=free
   - Nombre: `BabyShowerDeElenna`
2. Dentro de la organización crea un repositorio **público** llamado exactamente `BabyShowerDeElenna.github.io`.
3. Sube los archivos de esta carpeta (botón **"uploading an existing file"**, arrastra todo el contenido descomprimido, incluida la carpeta `assets`) y haz **Commit**.
   O por consola:
   ```bash
   git init && git add . && git commit -m "Baby shower de Elenna"
   git branch -M main
   git remote add origin https://github.com/BabyShowerDeElenna/BabyShowerDeElenna.github.io.git
   git push -u origin main
   ```
4. En 1–2 minutos queda en **https://BabyShowerDeElenna.github.io** (si no, revisa Settings → Pages → Deploy from a branch → `main` / root).

## Administrar
- **Agregar o editar regalos:** directamente en la pestaña *Regalos* (id único, cantidad = unidades disponibles; `link` e `imagen` son opcionales).
- **Ver quién regala qué:** pestaña *Reservas* (los invitados solo ven "Reservado").
- **Liberar un regalo:** borra la fila correspondiente en *Reservas*.
- **Aporte por Nequi:** llena `NEQUI` en `config.js`.

Sin `API_URL` la página funciona en **modo demo** (reservas solo en el navegador).
