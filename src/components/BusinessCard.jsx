import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
    motion, AnimatePresence, useMotionValue, useReducedMotion, useSpring, useTransform,
} from 'framer-motion';
import {
    FaTimes, FaDownload, FaShareAlt, FaCopy, FaCheck, FaQrcode, FaGlobe, FaGithub,
    FaLinkedinIn, FaTelegramPlane, FaRegEnvelope, FaMapMarkerAlt,
} from 'react-icons/fa';
import { makeQR, qrToSvgPath } from '../JS/qr';
import { CARD, SITE_URL, buildQrVCard } from '../cardConfig';
import '../style/businessCard.css';

const QUIET = 4;

const isIOS = () =>
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

const DETAILS = [
    { key: 'email', icon: <FaRegEnvelope />, label: 'Email', text: CARD.email, href: `mailto:${CARD.email}` },
    { key: 'web', icon: <FaGlobe />, label: 'Portfolio', text: SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, ''), href: SITE_URL },
    { key: 'gh', icon: <FaGithub />, label: 'GitHub', text: 'github.com/devv-koushik', href: CARD.github },
    { key: 'in', icon: <FaLinkedinIn />, label: 'LinkedIn', text: 'in/koushik-bhowmick', href: CARD.linkedin },
    { key: 'tg', icon: <FaTelegramPlane />, label: 'Telegram', text: CARD.telegramHandle, href: CARD.telegram },
];

const BusinessCard = ({ isOpen, onClose }) => {
    const reduce = useReducedMotion();
    const dialogRef = useRef(null);
    const closeRef = useRef(null);
    const openerRef = useRef(null);
    const onCloseRef = useRef(onClose);
    useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

    const [mode, setMode] = useState('contact'); // 'contact' = vCard QR, 'site' = portfolio-link QR
    const [copied, setCopied] = useState(false);
    const [canShare, setCanShare] = useState(false);
    const [ios, setIos] = useState(false);

    useEffect(() => {
        setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
        setIos(isIOS());
    }, []);

    // QR matrices (cheap, but computed once per mode)
    const qr = useMemo(
        () => (mode === 'contact' ? makeQR(buildQrVCard(), 'L') : makeQR(SITE_URL, 'M')),
        [mode]
    );
    const qrPath = useMemo(() => qrToSvgPath(qr, QUIET), [qr]);
    const qrBox = qr.size + QUIET * 2;

    /* ---- 3D tilt + moving sheen (desktop pointers only) ---- */
    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const rotX = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 140, damping: 18 });
    const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 140, damping: 18 });

    const onCardMove = (e) => {
        if (reduce || e.pointerType === 'touch') return;
        const r = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        mx.set(px - 0.5);
        my.set(py - 0.5);
        e.currentTarget.style.setProperty('--mx', `${px * 100}%`);
        e.currentTarget.style.setProperty('--my', `${py * 100}%`);
    };
    const onCardLeave = () => { mx.set(0); my.set(0); };

    /* ---- dialog behaviour: focus in, trap Tab, Esc closes, restore focus, lock scroll ---- */
    useEffect(() => {
        if (!isOpen) return undefined;
        openerRef.current = document.activeElement;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.__lenis?.stop?.();
        const t = setTimeout(() => closeRef.current?.focus(), 50);
        return () => {
            clearTimeout(t);
            document.body.style.overflow = prevOverflow;
            window.__lenis?.start?.();
            const opener = openerRef.current;
            if (opener && typeof opener.focus === 'function' && document.contains(opener)) opener.focus();
        };
    }, [isOpen]);

    const onKeyDown = (e) => {
        if (e.key === 'Escape') {
            e.stopPropagation();
            onCloseRef.current();
            return;
        }
        if (e.key !== 'Tab') return;
        const nodes = dialogRef.current?.querySelectorAll(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!nodes || !nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    };

    /* ---- actions ---- */
    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(SITE_URL);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Could not copy link:', err);
        }
    };

    const shareCard = async () => {
        try {
            await navigator.share({
                title: `${CARD.fullName}: Digital Business Card`,
                text: CARD.title,
                url: SITE_URL,
            });
        } catch (err) {
            /* user cancelled the share sheet: nothing to do */
        }
    };

    // Save the QR as a crisp 1024px PNG (handy for printing on a CV / poster)
    const downloadQR = () => {
        const px = 1024;
        const svg =
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${qrBox} ${qrBox}" width="${px}" height="${px}">` +
            `<rect width="100%" height="100%" fill="#ffffff"/>` +
            `<path d="${qrPath}" fill="#0b0f17" shape-rendering="crispEdges"/></svg>`;
        const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = px;
            canvas.height = px;
            canvas.getContext('2d').drawImage(img, 0, 0, px, px);
            canvas.toBlob((blob) => {
                if (!blob) return;
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = mode === 'contact' ? 'koushik-contact-qr.png' : 'koushik-portfolio-qr.png';
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            }, 'image/png');
            URL.revokeObjectURL(url);
        };
        img.src = url;
    };

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="bc-overlay"
                    data-lenis-prevent
                    onKeyDown={onKeyDown}
                    onClick={onClose}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                >
                    <motion.div
                        ref={dialogRef}
                        className="bc-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="bc-title"
                        onClick={(e) => e.stopPropagation()}
                        initial={reduce ? false : { opacity: 0, y: 36, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
                        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <button ref={closeRef} className="bc-close" onClick={onClose} aria-label="Close business card">
                            <FaTimes />
                        </button>

                        {/* ================= THE CARD ================= */}
                        <motion.div
                            className="bc-card"
                            onPointerMove={onCardMove}
                            onPointerLeave={onCardLeave}
                            style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 1100 }}
                        >
                            <div className="bc-info">
                                <div className="bc-topline">
                                    <span className="bc-badge"><FaQrcode aria-hidden="true" /> Digital business card</span>
                                    <span className="bc-open"><i aria-hidden="true" /> Open to work</span>
                                </div>

                                <div className="bc-id">
                                    <span className="bc-avatar">
                                        <img
                                            src="/assets/mee.webp"
                                            alt=""
                                            width="84"
                                            height="104"
                                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                        />
                                    </span>
                                    <div>
                                        <h2 id="bc-title">{CARD.fullName}</h2>
                                        <p className="bc-role">{CARD.title}</p>
                                        <p className="bc-org">{CARD.org}</p>
                                    </div>
                                </div>

                                <ul className="bc-details">
                                    {DETAILS.map((d) => (
                                        <li key={d.key}>
                                            <a
                                                href={d.href}
                                                {...(d.key === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                                            >
                                                <span className="bc-d-ico" aria-hidden="true">{d.icon}</span>
                                                <span className="bc-d-text">
                                                    <small>{d.label}</small>
                                                    <b>{d.text}</b>
                                                </span>
                                            </a>
                                        </li>
                                    ))}
                                    <li className="bc-loc">
                                        <span className="bc-d-ico" aria-hidden="true"><FaMapMarkerAlt /></span>
                                        <span className="bc-d-text">
                                            <small>Location</small>
                                            <b>{CARD.city}, {CARD.country}</b>
                                        </span>
                                    </li>
                                </ul>
                            </div>

                            <div className="bc-qrcol">
                                <div className="bc-seg" role="group" aria-label="QR code type">
                                    <button
                                        type="button"
                                        className={mode === 'contact' ? 'is-active' : ''}
                                        aria-pressed={mode === 'contact'}
                                        onClick={() => setMode('contact')}
                                    >
                                        Contact
                                    </button>
                                    <button
                                        type="button"
                                        className={mode === 'site' ? 'is-active' : ''}
                                        aria-pressed={mode === 'site'}
                                        onClick={() => setMode('site')}
                                    >
                                        Website
                                    </button>
                                </div>

                                <div className="bc-qr">
                                    <svg
                                        viewBox={`0 0 ${qrBox} ${qrBox}`}
                                        role="img"
                                        aria-label={mode === 'contact' ? 'QR code containing contact details' : 'QR code linking to the portfolio website'}
                                        shapeRendering="crispEdges"
                                    >
                                        <rect width={qrBox} height={qrBox} fill="#ffffff" />
                                        <path d={qrPath} fill="#0b0f17" />
                                    </svg>
                                </div>

                                <p className="bc-hint">
                                    {mode === 'contact'
                                        ? 'Scan with your phone camera to add my contact details.'
                                        : 'Scan to open my portfolio website.'}
                                </p>
                            </div>
                        </motion.div>

                        {/* ================= ACTIONS ================= */}
                        <div className="bc-actions">
                            <a
                                className="bc-btn bc-btn-solid"
                                href={CARD.vcfPath}
                                {...(ios ? {} : { download: 'Koushik_Bhowmick.vcf' })}
                            >
                                <FaDownload aria-hidden="true" /> Save contact
                            </a>
                            {canShare && (
                                <button type="button" className="bc-btn bc-btn-ghost" onClick={shareCard}>
                                    <FaShareAlt aria-hidden="true" /> Share
                                </button>
                            )}
                            <button type="button" className={`bc-btn bc-btn-ghost ${copied ? 'is-ok' : ''}`} onClick={copyLink}>
                                {copied ? <><FaCheck aria-hidden="true" /> Copied</> : <><FaCopy aria-hidden="true" /> Copy link</>}
                            </button>
                            <button type="button" className="bc-btn bc-btn-ghost" onClick={downloadQR}>
                                <FaQrcode aria-hidden="true" /> Save QR
                            </button>
                        </div>
                        <p className="bc-foot">
                            &ldquo;Save contact&rdquo; adds my email, links and Telegram straight into your phone&rsquo;s Contacts app.
                        </p>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default BusinessCard;
