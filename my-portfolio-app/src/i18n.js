import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import es from './locales/es.json';

let savedLanguage;
try 
{
    savedLanguage = localStorage.getItem('language');
} 
catch {
    // The site still works when browser storage is unavailable.
}

const syncLanguage = (language) => 
{
    const code = language === 'es' ? 'es' : 'en';

    document.documentElement.lang = code;
    const description = i18n.t('seo.description', { lng: code });
    document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]')
        .forEach(meta => { meta.content = description; });
    document.querySelector('meta[property="og:locale"]').content = code === 'es' ? 'es_CL' : 'en_US';
    document.body.classList.toggle('language-en', code === 'en');
    document.body.classList.toggle('language-es', code === 'es');

    try 
    {
        localStorage.setItem('language', code);
    } 
    catch 
    {
        // Persistence is optional; language switching remains available.
    }
};

i18n.use(initReactI18next).init({
    resources: { en: { translation: en }, es: { translation: es } },
    lng: savedLanguage === 'es' ? 'es' : 'en',
    fallbackLng: 'en',
    supportedLngs: ['en', 'es'],
    initAsync: false,
    interpolation: { escapeValue: false },
});

syncLanguage(i18n.resolvedLanguage);
i18n.on('languageChanged', syncLanguage);

export default i18n;
