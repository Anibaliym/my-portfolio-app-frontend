import resumeEs from '../docs/Anibal_Yanez_Senior_NET_Developer_CV.pdf?url';
import resumeEn from '../docs/Anibal_Yanez_Senior_NET_Developer_CV_EN.pdf?url';

export const profile = {
    available: false,
    email: 'Anibaliym@gmail.com',
    linkedIn: 'https://www.linkedin.com/in/anibal-ya%C3%B1ez-moraga-568b67113/',
    github: 'https://github.com/Anibaliym',
};

export const getResume = (language) => language === 'es'
    ? { url: resumeEs, filename: 'Anibal_Yanez_Senior_NET_Developer_CV.pdf' }
    : { url: resumeEn, filename: 'Anibal_Yanez_Senior_NET_Developer_CV_EN.pdf' };
