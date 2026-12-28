import { profile } from './assets/data/profile';
import { trackEvent } from './MyPortfolioApp/services/eventTrackingService';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Github, Linkedin } from 'lucide-react';
import { AboutPage } from './MyPortfolioApp/pages/AboutPage';
import { ExperiencePage } from './MyPortfolioApp/pages/ExperiencePage';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MenuBar } from './MyPortfolioApp/components/ui/MenuBar';
import { ProyectsPage } from './MyPortfolioApp/pages/ProyectsPage';
import { ToggleLanguage } from './MyPortfolioApp/components/toggles/ToggleLanguage';
import { ToggleTheme } from './MyPortfolioApp/components/toggles/ToggleTheme';

const linkedIn = 'https://www.linkedin.com/in/anibal-ya%C3%B1ez-moraga-568b67113/';

export const MyPortfolioApp = () => {
    const { t } = useTranslation();
    const { pathname } = useLocation();
    const path = pathname.toLowerCase().replace(/\/+$/, '');
    const canonical = 'https://ayanez.cl' + (['/experience', '/proyects'].includes(path) ? path : '/about');

    useEffect(() => {
        document.querySelector('meta[property="og:url"]').content = canonical;
    }, [canonical]);

    // Recordar solo la última ruta evita duplicados en StrictMode y permite contar visitas de regreso.
    const lastPath = useRef(null);

    useEffect(() => {
        if (lastPath.current === pathname) 
            return;
        
        lastPath.current = pathname;
        
        // La raíz redirige a /about. Solo se cuenta la página de destino.
        if (pathname !== '/') 
            trackEvent('page_view');
        
    }, [pathname]);

    return (
        <div className="principal-container">
            <link rel="canonical" href={canonical} />
            <aside className="left-panel">
                <div className="profile-topline">
                    <div className="appearance-controls"><ToggleLanguage /><ToggleTheme /></div>
                </div>
                <div className="profile-intro">
                    <h1 className="title">Anibal Yañez<span>.</span></h1>
                    <p className="profile-role">{t('profile.role')}</p>
                    <p className="text-description">{t('design.heroDescription')}</p>
                    {profile.available && <p className="availability">{t('profile.available')}</p>}
                </div>
                <MenuBar />
                <div className="profile-footer">
                    <span>{t('design.builtWith')}</span>
                    {/* Los enlaces se abren sin esperar la respuesta de EventTracking. */}
                    <div className="social-icons">
                        <a onClick={() => trackEvent('linkedin_click')} href={linkedIn} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><Linkedin size={20} /></a>
                        <a onClick={() => trackEvent('github_click')} href="https://github.com/Anibaliym" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><Github size={20} /></a>
                    </div>
                </div>
            </aside>
            <main className="right-panel" key={pathname}>
                <Routes>
                    <Route path="/" element={<Navigate to="/about" replace />} />
                    <Route path="about" element={<AboutPage />} />
                    <Route path="experience" element={<ExperiencePage />} />
                    <Route path="proyects" element={<ProyectsPage />} />
                    <Route path="/*" element={<AboutPage />} />
                </Routes>
            </main>
        </div>
    );
};
