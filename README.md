# SIMON · Control de Temperatura — prototipo front

Front navegable de la propuesta "Control de Temperatura" (SIMON · Assistcargo, nov. 2026).
React 18 + Vite + React Router + Leaflet. Datos de ejemplo, sin backend: todo vive en memoria y se reinicia al recargar.

## Cómo levantarlo

```bash
npm install
npm run dev        # abre http://localhost:5173
npm run build      # versión para publicar en dist/
```

## Qué hay

| Producto | Pantallas |
|---|---|
| **SIMON 4.0** (`/simon`) | Dashboard con mapa, Centro de Control, Detalle del viaje (gráfico + mapa sincronizados), Viajes, Incidentes, Informes de viaje (3 páginas, imprimible), Sensores, Avisos de temperatura, Mercaderías del cliente, Puestos de operador, Catálogo, Perfiles térmicos |
| **SIMON MIPS** (`/mips`) | Vista general con columna Temperatura, Declarar nuevo viaje (tres puertas), Posibles siniestros, Casos, Recuperos activos |
| **Extranet del cliente** (`/extranet`) | Mis cargas con temperatura + detalle, Declarar viaje, Informes, Mis siniestros |
| **AssistData** (`/assistdata`) | KPIs Temperatura (resumen, cumplimiento, siniestralidad), Datos desde MIPS |
| **Enlace externo** (`/externo`) | Inspector (vista celular) y Liquidador, sin usuario de SIMON |

## Flujos que funcionan de punta a punta

- Centro de Control → **Atender** una alarma → queda en gestión a tu nombre.
- Incidente o detalle → **Marcar posible siniestro** → aparece en MIPS › Posibles siniestros → **Abrir siniestro** crea el caso con la evidencia → asignar inspector / liquidador → enlaces externos.
- **Declarar viaje** (MIPS, extranet o SIMON 4.0): el perfil térmico se resuelve solo por cliente + mercadería + destino; sin sensor el viaje queda **No listo**.
- **Perfiles térmicos** editables con simulador "así se va a comportar con una lectura de X°".
- **Avisos**: matriz evento × rol, clic en la celda para cambiar canal (nada / correo / WhatsApp / los dos).

## Estructura

```
src/
  data/mock.js         datos de ejemplo (viajes, perfiles, incidentes, siniestros, lecturas)
  store/Store.jsx      estado global y acciones (atender, marcar/abrir siniestro, declarar…)
  components/          layout, UI, gráfico de temperatura, mapa
  pages/simon|mips|extranet|assistdata|externo
  styles/app.css       tokens de marca Assistcargo (verde #16a34a + navy #0b1220) y componentes
```
