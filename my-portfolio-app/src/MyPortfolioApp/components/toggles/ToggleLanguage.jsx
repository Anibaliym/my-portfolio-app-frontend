import i18n from '../../../i18n';
import { trackEvent } from '../../services/eventTrackingService';
import { useTranslation } from 'react-i18next';

export const ToggleLanguage = () => 
{
    const { t } = useTranslation();

    const selectLanguage = async (language) =>  {
        const previousLanguage = i18n.resolvedLanguage;

        await i18n.changeLanguage(language);
        
        // Solo contamos cambios manuales confirmados por i18next. El servicio lee el nuevo idioma del HTML.
        if (previousLanguage !== language && i18n.resolvedLanguage === language) 
            trackEvent('language_change', { previousLanguage });
    };

    return (
        <div className="appearance-selector language-selector" role="group" aria-label={t('language.label')}>
            {['es', 'en'].map(language => (
                <button key={language} type="button" className="appearance-option"
                    onClick={() => selectLanguage(language)}
                    aria-pressed={i18n.resolvedLanguage === language}
                    aria-label={t(`language.${language}`)} title={t(`language.${language}`)}>
                    {language.toUpperCase()}
                </button>
            ))}
        </div>
    );
};
