# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript and enable type-aware lint rules. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Idiomas (i18next)

La configuración está en `src/i18n.js` y se importa antes de renderizar React.
El idioma inicial es inglés, salvo que exista una preferencia española guardada
en la clave `language` de localStorage. El selector usa `i18n.changeLanguage`
y sincroniza la preferencia, el atributo `lang` del HTML y el título del documento.

Los textos están en `src/locales/en.json` y `src/locales/es.json`. Para añadir
contenido, agrega la misma clave en ambos archivos y utiliza `t('seccion.clave')`
desde `useTranslation()`. Para frases con formato, utiliza `Trans` y etiquetas
como `<highlight>`, conservando la frase completa en la traducción.

La experiencia comparte empresas, años y tecnologías en
`src/assets/data/experienceData.js`; los meses, cargos y descripciones se
traducen mediante las claves `experience.entries.<id>`.
Las capturas del proyecto son imágenes existentes: se traducen sus descripciones
y textos alternativos, pero no el contenido dentro de las imágenes.

Referencias: [hooks de react-i18next](https://react.i18next.com/latest/using-with-hooks)
y [componente Trans](https://react.i18next.com/latest/trans-component).

### Enlace al CV

Los CV se incluyen desde `src/assets/docs` en formato PDF. El enlace de “Acerca de mí” abre la versión española o inglesa según el idioma activo en una pestaña nueva. Los Word originales se conservan como documentos editables. Vite empaqueta ambos PDF en el build.

## EventTracking

El portafolio registra navegación e interacciones mediante `POST /api/events`. El servicio es opcional y no requiere claves.

### Desarrollo

Con la API en ejecución, instala las dependencias con `npm ci`. Copia las siguientes variables de `.env.example` en `.env.development.local` para limitar la configuración al desarrollo. Vite también admite `.env.local`, que se carga en todos los modos.

```dotenv
VITE_EVENT_TRACKING_API_URL=http://localhost:5210
VITE_EVENT_TRACKING_APPLICATION_CODE=portfolio
VITE_EVENT_TRACKING_ENABLED=true
```

Ejecuta `npm run dev` y abre `http://localhost:5173`. Reinicia Vite después de editar las variables. Solo el valor exacto `true` activa el envío y se requieren URL y código. Usa `false` para desactivarlo.

En DevTools → Red, filtra por `events` y revisa los POST. Cada éxito devuelve 204 sin cuerpo. El preflight OPTIONS es independiente. Comprueba estas acciones con StrictMode activo.

| Evento | Cuándo se envía |
| --- | --- |
| page_view | Al entrar y cambiar de pathname, incluido volver atrás. La raíz redirige a /about. Cambiar solo la consulta o el fragmento no cuenta. |
| project_view | Al mostrar el proyecto en /proyects, una vez por visita, con projectId igual a my-account. |
| resume_click | Al pulsar el enlace al PDF en /about. |
| linkedin_click | Al pulsar LinkedIn. |
| github_click | Al pulsar GitHub. |
| language_change | Al seleccionar otro idioma, con language y previousLanguage. |

Ejemplo de cuerpo enviado al visitar /about

```json
{
  "applicationCode": "portfolio",
  "eventType": "page_view",
  "path": "/about",
  "referrer": "example.org",
  "deviceType": "desktop",
  "browser": "Chrome",
  "operatingSystem": "macOS",
  "metadata": { "language": "en" }
}
```

Bloquea la URL de la API en DevTools y comprueba que puedes navegar, abrir enlaces y cambiar el idioma. El servicio ignora errores, limita la espera a cinco segundos y no reintenta. Ejecuta `npm run typecheck` para el código TypeScript, `npm run lint` para JS/JSX y `npm run build` para compilar.

### Producción y privacidad

Antes de compilar, define las tres variables en el entorno de compilación o en `.env.production`. Usa la URL base HTTPS pública sin /api/events. Vite incorpora los valores al paquete y cualquier cambio requiere recompilar. Nunca guardes secretos en variables VITE_.

La API debe admitir el origen exacto del frontend (en desarrollo, `http://localhost:5173`), el método POST y la cabecera Content-Type en el preflight. Si cambia el puerto, cambia el origen.

Se envía el pathname sin consulta ni fragmento y solo el hostname de procedencia cuando está disponible. Evita datos personales en rutas y metadatos. La clasificación del dispositivo es aproximada. El JSON no incluye el User-Agent completo, identificadores persistentes ni sesión. El navegador puede enviar sus cabeceras HTTP habituales. El backend obtiene la IP y la fecha.
