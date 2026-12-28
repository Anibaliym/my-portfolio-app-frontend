import { ArrowRight, Database, Monitor, Server } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const ArchitectureDiagram = () => {
    const { t } = useTranslation();
    return (
        <figure className="architecture">
            <figcaption>{t('projects.diagram.caption')}</figcaption>
            <ol>
                <li>
                    <Monitor aria-hidden="true" size={18} />
                    <strong>{t('projects.diagram.frontend')}</strong>
                    React + TypeScript
                </li>
                <li className="architecture-link">
                    HTTP / JSON
                    <ArrowRight aria-hidden="true" size={18} />
                </li>
                <li>
                    <Server aria-hidden="true" size={18} />
                    <strong>{t('projects.diagram.backend')}</strong>
                    ASP.NET Core / .NET 8
                    <span>{t('projects.diagram.api')}</span>
                    <span>{t('projects.diagram.logic')}</span>
                    Entity Framework Core
                </li>
                <li className="architecture-link" aria-hidden="true"><ArrowRight size={18} /></li>
                <li>
                    <Database aria-hidden="true" size={18} />
                    <strong>{t('projects.diagram.storage')}</strong>
                    PostgreSQL
                </li>
            </ol>
        </figure>
    );
};
