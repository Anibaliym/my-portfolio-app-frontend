// Vite expone estas variables al cliente. Solo el valor literal "true" habilita el envío.
const config = {
    enabled: import.meta.env.VITE_EVENT_TRACKING_ENABLED === 'true',
    apiUrl: import.meta.env.VITE_EVENT_TRACKING_API_URL?.trim(),
    applicationCode: import.meta.env.VITE_EVENT_TRACKING_APPLICATION_CODE?.trim(),
};

/** Datos específicos del evento. Usar valores serializables en JSON y sin datos personales. */
interface EventMetadata {
    [key: string]: unknown;
}

/** Cuerpo de POST /api/events. El servidor determina la IP y la fecha de registro. */
interface TrackingEvent {
    applicationCode: string;
    eventType: string;
    path: string;
    referrer?: string;
    deviceType?: 'desktop' | 'mobile' | 'tablet';
    browser?: string;
    operatingSystem?: string;
    metadata: EventMetadata;
}

/** Conserva solo el hostname de origen y lo omite si la URL no está disponible o es inválida. */
const getReferrer = () => {
    try 
    {
        return document.referrer ? new URL(document.referrer).hostname || undefined : undefined;
    } 
    catch 
    {
        return undefined;
    }
}

/** Estima el entorno del visitante sin incluir el User-Agent completo en el JSON. */
const getVisitorInfo = () : Partial<TrackingEvent> => {
    const ua = navigator.userAgent;

    // Algunos iPad se identifican como Macintosh cuando solicitan la versión de escritorio.
    const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    
    const operatingSystem = ipad ? 'iPadOS'
        : /iPhone|iPod/.test(ua) ? 'iOS'
        : /Android/.test(ua) ? 'Android'
        : /Windows/.test(ua) ? 'Windows'
        : /Macintosh/.test(ua) ? 'macOS'
        : /CrOS/.test(ua) ? 'ChromeOS'
        : /Linux/.test(ua) ? 'Linux' : undefined;

    const deviceType = ipad || /Tablet|Kindle|Silk\//i.test(ua) ? 'tablet'
        : /Mobile|iPhone|iPod/i.test(ua) ? 'mobile'
        : operatingSystem === 'Android' ? 'tablet'
        : operatingSystem ? 'desktop' : undefined;

    // Edge, Opera y Samsung Internet también pueden incluir Chrome en su User-Agent.
    const browser = /Edg(A|iOS)?\//.test(ua) ? 'Edge'
        : /OPR\//.test(ua) ? 'Opera'
        : /SamsungBrowser\//.test(ua) ? 'Samsung Internet'
        : /Firefox|FxiOS/.test(ua) ? 'Firefox'
        : /Chrome|CriOS/.test(ua) ? 'Chrome'
        : /Safari/.test(ua) ? 'Safari' : undefined;

    return { deviceType, browser, operatingSystem, referrer: getReferrer() };
}

/**
 * Envía un evento sin bloquear la navegación. Si falta configuración, omite el envío.
 * La promesa se resuelve incluso si la API falla y no confirma que el evento se haya guardado.
 *
 * @param eventType Nombre del evento, por ejemplo, page_view o project_view.
 * @param metadata Datos adicionales. El idioma se toma siempre del documento.
 */
export async function trackEvent(eventType: string, metadata: EventMetadata = {}): Promise<void> {
    const { enabled, apiUrl, applicationCode } = config;
    
    if (!enabled || !apiUrl || !applicationCode || !eventType?.trim()) 
        return;

    try 
    {
        const endpoint = new URL(apiUrl.replace(/\/+$/, '') + '/api/events');
        if (!['http:', 'https:'].includes(endpoint.protocol)) return;

        const event: TrackingEvent = {
            ...getVisitorInfo(),
            applicationCode,
            eventType,
            // pathname excluye la consulta y el fragmento, que podrían contener datos sensibles.
            path: window.location.pathname,
            metadata: { ...metadata, language: document.documentElement.lang || undefined },
        };

        await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(event),
            // Permite que la solicitud continúe si el clic provoca una navegación.
            keepalive: true,
            credentials: 'omit',
            // Evita enviar la URL actual en la cabecera Referer, independiente del hostname del JSON.
            referrerPolicy: 'no-referrer',
            // Render puede tardar más de 50 segundos en reactivar la API.
            signal: AbortSignal.timeout(import.meta.env.PROD ? 60_000 : 5_000),
        });
        // El éxito devuelve 204 sin cuerpo. Los errores HTTP tampoco generan reintentos.
    } 
    catch {
        // Los fallos de red y tiempos de espera no deben interrumpir el uso del portafolio.
    }
}
