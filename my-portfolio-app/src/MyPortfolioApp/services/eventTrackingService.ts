const config = {
    enabled: import.meta.env.VITE_EVENT_TRACKING_ENABLED === 'true',
    apiUrl: import.meta.env.VITE_EVENT_TRACKING_API_URL?.trim(),
    applicationCode: import.meta.env.VITE_EVENT_TRACKING_APPLICATION_CODE?.trim(),
};

interface EventMetadata {
    [key: string]: unknown;
}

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

const getVisitorInfo = () : Partial<TrackingEvent> => {
    const ua = navigator.userAgent;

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

    const browser = /Edg(A|iOS)?\//.test(ua) ? 'Edge'
        : /OPR\//.test(ua) ? 'Opera'
        : /SamsungBrowser\//.test(ua) ? 'Samsung Internet'
        : /Firefox|FxiOS/.test(ua) ? 'Firefox'
        : /Chrome|CriOS/.test(ua) ? 'Chrome'
        : /Safari/.test(ua) ? 'Safari' : undefined;

    return { deviceType, browser, operatingSystem, referrer: getReferrer() };
}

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
            path: window.location.pathname,
            metadata: { ...metadata, language: document.documentElement.lang || undefined },
        };

        await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(event),
            keepalive: true,
            credentials: 'omit',
            referrerPolicy: 'no-referrer',
            signal: AbortSignal.timeout(5000),
        });
        // Neither 204 nor HTTP errors require a response body or a retry.
    } 
    catch {
        // Tracking is optional, including when offline or timing out.
    }
}
