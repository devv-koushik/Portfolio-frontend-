// Digital business card: single source of truth for the details shown on the card,
// encoded in the QR code and written into the downloadable .vcf.
//
// PRIVACY: the phone number is intentionally left empty (it was removed from the site).
// If you ever want it on the card, put it in `phone` as '+91XXXXXXXXXX' AND add a TEL line to
// public/assets/Koushik_Bhowmick.vcf (the static file used by the "Save contact" button).
//
// If you change anything here, update public/assets/Koushik_Bhowmick.vcf to match.

export const SITE_URL = 'https://dev-koushik.vercel.app/';

export const CARD = {
    firstName: 'Koushik',
    lastName: 'Bhowmick',
    fullName: 'Koushik Bhowmick',
    title: 'Full-Stack Developer & AI Enthusiast',
    org: 'UEM Kolkata (B.Tech, CSE AI)',
    email: 'koushikbhowmick04@gmail.com',
    phone: '',
    website: SITE_URL,
    github: 'https://github.com/devv-koushik',
    linkedin: 'https://www.linkedin.com/in/koushik-bhowmick-a832a5319/',
    telegram: 'https://t.me/Rick12467',
    telegramHandle: '@Rick12467',
    city: 'Kolkata',
    region: 'West Bengal',
    country: 'India',
    note: 'Open to internships and freelance opportunities.',
    vcfPath: '/assets/Koushik_Bhowmick.vcf',
};

const esc = (s) =>
    String(s)
        .replace(/\\/g, '\\\\')
        .replace(/\n/g, '\\n')
        .replace(/,/g, '\\,')
        .replace(/;/g, '\\;');

/**
 * Compact vCard 3.0 used inside the QR code (kept short so the QR stays easy to scan).
 * Phone cameras show an "Add contact" prompt when they read this.
 */
export const buildQrVCard = () => {
    const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${esc(CARD.lastName)};${esc(CARD.firstName)};;;`,
        `FN:${esc(CARD.fullName)}`,
        `TITLE:${esc(CARD.title)}`,
        `EMAIL:${CARD.email}`,
    ];
    if (CARD.phone) lines.push(`TEL:${CARD.phone}`);
    lines.push(`URL:${CARD.website}`, `URL:${CARD.github}`, `URL:${CARD.linkedin}`, `URL:${CARD.telegram}`, 'END:VCARD');
    return lines.join('\r\n');
};

// Lets any component open the card without importing it (the card itself is lazy-loaded)
export const openBusinessCard = () => {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('open-business-card'));
};
