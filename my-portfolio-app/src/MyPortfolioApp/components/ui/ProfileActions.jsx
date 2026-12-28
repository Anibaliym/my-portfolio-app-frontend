import { Download, Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getResume, profile } from '../../../assets/data/profile';
import { trackEvent } from '../../services/eventTrackingService';

export const ProfileActions = () => {
    const { t, i18n } = useTranslation();
    const resume = getResume(i18n.resolvedLanguage);

    return (
        <>
            {profile.available && <p className="availability">{t('profile.available')}</p>}
            <div className="profile-actions">
                <a href={resume.url} download={resume.filename} onClick={() => trackEvent('resume_click')}>
                    <Download size={16} aria-hidden="true" />{t('profile.download')}
                </a>
                <a href={`mailto:${profile.email}`}>
                    <Mail size={16} aria-hidden="true" />{t('profile.contact')}
                </a>
            </div>
        </>
    );
};
