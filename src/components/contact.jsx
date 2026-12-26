import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
    FaLinkedinIn, FaInstagram, FaFacebookF, FaGithub, FaPaperPlane, FaCopy, FaCheck,
    FaRegUser, FaRegEnvelope, FaPhoneAlt, FaRegCommentDots, FaShieldAlt, FaArrowRight, FaQrcode,
} from 'react-icons/fa';
import { FaXTwitter, FaLocationDot, FaPhoneVolume } from 'react-icons/fa6';
import { MdEmail } from 'react-icons/md';
import { SiFiverr } from 'react-icons/si';
import { IoRefreshOutline } from 'react-icons/io5';
import { API_BASE_URL, FIVERR } from '../config';
import '../style/contact.css';

const EMAIL = 'koushikbhowmick04@gmail.com';
// Personal phone number is intentionally NOT shown on the site (privacy). Telegram is the quick-chat option.
const TELEGRAM_USER = 'Rick12467';
const TOPICS = ['Project', 'Collaboration', 'Internship', 'Just saying hi'];

const SOCIALS = [
    { label: 'LinkedIn',  href: 'https://www.linkedin.com/in/koushik-bhowmick-a832a5319/', icon: <FaLinkedinIn />, brand: '#0a66c2' },
    { label: 'GitHub',    href: 'https://github.com/devv-koushik',                          icon: <FaGithub />,     brand: '#6e40c9' },
    { label: 'Instagram', href: 'https://www.instagram.com/koush__iik/',                    icon: <FaInstagram />,  brand: '#e1306c' },
    { label: 'Facebook',  href: 'https://www.facebook.com/profile.php?id=61586566007159',   icon: <FaFacebookF />,  brand: '#1877f2' },
    { label: 'X / Twitter', href: 'https://www.twitter.com/',                               icon: <FaXTwitter />,   brand: '#111111' },
];

// Fiverr appears here only while the switch in src/config.js is on
if (FIVERR.show) {
    SOCIALS.push({ label: 'Fiverr', href: FIVERR.profileUrl, icon: <SiFiverr />, brand: '#1dbf73' });
}

const Reveal = ({ children, delay = 0, className = '', as = 'div', ...rest }) => {
    const reduce = useReducedMotion();
    const Tag = motion[as];
    return (
        <Tag
            {...rest}
            className={className}
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.65, delay, ease: [0.16, 1, 0.3, 1] }}
        >
            {children}
        </Tag>
    );
};

const Contact = () => {
    const reduce = useReducedMotion();

    // State to manage form data
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: '',
        botCheck: ''
    });
    const [topic, setTopic] = useState('');

    // CAPTCHA State
    const [captchaCode, setCaptchaCode] = useState('');
    const [captchaInput, setCaptchaInput] = useState('');
    const [captchaError, setCaptchaError] = useState('');
    const captchaCanvasRef = useRef(null);

    // State to manage UI feedback (loading, success, error)
    const [status, setStatus] = useState('');
    const [copiedEmail, setCopiedEmail] = useState(false);

    // Live Kolkata time
    const [time, setTime] = useState('');
    useEffect(() => {
        const tick = () => setTime(
            new Date().toLocaleTimeString('en-US', {
                timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true,
            })
        );
        tick();
        const id = setInterval(tick, 30000);
        return () => clearInterval(id);
    }, []);

    const handleCopyEmail = async () => {
        try {
            await navigator.clipboard.writeText(EMAIL);
            setCopiedEmail(true);
            setTimeout(() => setCopiedEmail(false), 2000);
        } catch (err) {
            console.error('Could not copy email:', err);
        }
    };

    // Draw CAPTCHA characters with distortion and noise onto canvas
    const drawCaptcha = useCallback((code) => {
        const canvas = captchaCanvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        const isLight = document.documentElement.getAttribute('data-theme') === 'light';

        // Background fill
        ctx.fillStyle = isLight ? '#efe8dc' : '#181b20';
        ctx.fillRect(0, 0, width, height);

        // Noise lines
        for (let i = 0; i < 5; i++) {
            ctx.strokeStyle = isLight ? 'rgba(194, 58, 69, 0.28)' : 'rgba(255, 255, 255, 0.16)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(Math.random() * width, Math.random() * height);
            ctx.bezierCurveTo(
                Math.random() * width, Math.random() * height,
                Math.random() * width, Math.random() * height,
                Math.random() * width, Math.random() * height
            );
            ctx.stroke();
        }

        // Noise dots
        for (let i = 0; i < 30; i++) {
            ctx.fillStyle = isLight ? 'rgba(120, 105, 90, 0.3)' : 'rgba(255, 255, 255, 0.22)';
            ctx.beginPath();
            ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 2, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw distorted characters
        const darkColors = ['#ff6b76', '#e28743', '#e5e4d1', '#7ec8e3', '#f39c12'];
        const lightColors = ['#c23a45', '#1e2429', '#8b3232', '#4338ca', '#b45309'];
        const colors = isLight ? lightColors : darkColors;

        const charWidth = (width - 24) / code.length;
        for (let i = 0; i < code.length; i++) {
            const char = code[i];
            const fontSize = 22 + Math.floor(Math.random() * 5);
            ctx.font = `bold ${fontSize}px "Space Grotesk", "Fira Code", monospace`;
            ctx.fillStyle = colors[i % colors.length];

            const x = 14 + i * charWidth;
            const y = height / 2 + 7;
            const angle = (Math.random() - 0.5) * 0.45;

            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.fillText(char, 0, 0);
            ctx.restore();
        }
    }, []);

    // Generate a fresh random 6-character code
    const generateCaptcha = useCallback(() => {
        const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
        let code = '';
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setCaptchaCode(code);
        setCaptchaError('');
        setTimeout(() => drawCaptcha(code), 20);
    }, [drawCaptcha]);

    // Initialize CAPTCHA on mount and re-draw on theme change
    useEffect(() => {
        generateCaptcha();
    }, [generateCaptcha]);

    useEffect(() => {
        const handleThemeChange = () => {
            if (captchaCode) {
                drawCaptcha(captchaCode);
            }
        };
        window.addEventListener('themeChange', handleThemeChange);
        return () => window.removeEventListener('themeChange', handleThemeChange);
    }, [captchaCode, drawCaptcha]);

    // Function to handle changes in form inputs
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prevState => ({
            ...prevState,
            [name]: value
        }));
    };

    // Function to handle form submission with CAPTCHA verification
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate CAPTCHA
        if (!captchaInput.trim()) {
            setCaptchaError('Please enter the CAPTCHA code.');
            return;
        }

        if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
            setCaptchaError('Incorrect CAPTCHA code. Please try again.');
            generateCaptcha();
            setCaptchaInput('');
            return;
        }

        setCaptchaError('');
        setStatus('submitting');

        // The chosen topic (if any) is prefixed to the message so the backend schema stays unchanged
        const payload = {
            ...formData,
            message: topic ? `[${topic}] ${formData.message}` : formData.message,
        };

        try {
            const response = await fetch(`${API_BASE_URL}/api/contacts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                console.log('Submission successful!');
                setStatus('success');
                setFormData({ name: '', email: '', phone: '', message: '', botCheck: '' });
                setTopic('');
                setCaptchaInput('');
                generateCaptcha();
            } else {
                console.error('Submission failed with status:', response.status);
                setStatus('error');
            }
        } catch (error) {
            console.error('An error occurred during submission:', error);
            setStatus('error');
        }
    };

    const sending = status === 'submitting';

    return (
        <section className="ct" id="contact">
            <div className="ct-shell">
                {/* ================= HEADING ================= */}
                <Reveal className="ct-head">
                    <span className="ct-eyebrow"><b>04</b> / Contact</span>
                    <h2>Let&rsquo;s build something <em>together.</em></h2>
                    <p>
                        Feel free to reach out for collaborations, project discussions, or any
                        exciting opportunities.
                    </p>
                </Reveal>

                <div className="ct-grid">
                    {/* ================= LEFT: info ================= */}
                    <aside className="ct-side">
                        <Reveal className="ct-avail">
                            <span className="ct-pulse" aria-hidden="true" />
                            <span>Available for internships &amp; freelance</span>
                            <span className="ct-clock">{time ? `${time} IST` : ''}</span>
                        </Reveal>

                        <Reveal as="ul" delay={0.08} className="ct-methods">
                            <li>
                                <a className="ct-method" href={`mailto:${EMAIL}`}>
                                    <span className="ct-method-ico"><MdEmail aria-hidden="true" /></span>
                                    <span className="ct-method-text">
                                        <small>Email</small>
                                        <strong>{EMAIL}</strong>
                                    </span>
                                    <FaArrowRight className="ct-method-arrow" aria-hidden="true" />
                                </a>
                                <button
                                    type="button"
                                    className={`ct-copy ${copiedEmail ? 'is-copied' : ''}`}
                                    onClick={handleCopyEmail}
                                    aria-label="Copy email address"
                                >
                                    {copiedEmail ? <><FaCheck size={11} /> Copied</> : <><FaCopy size={11} /> Copy</>}
                                </button>
                            </li>
                            <li>
                                <a
                                    className="ct-method"
                                    href={`https://t.me/${TELEGRAM_USER}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <span className="ct-method-ico"><FaPhoneVolume aria-hidden="true" /></span>
                                    <span className="ct-method-text">
                                        <small>Quick Call</small>
                                        <strong>Connect on call</strong>
                                    </span>
                                    <FaArrowRight className="ct-method-arrow" aria-hidden="true" />
                                </a>
                            </li>
                            <li>
                                <div className="ct-method ct-method-static">
                                    <span className="ct-method-ico"><FaLocationDot aria-hidden="true" /></span>
                                    <span className="ct-method-text">
                                        <small>Address</small>
                                        <strong>Kolkata, India</strong>
                                    </span>
                                </div>
                            </li>
                        </Reveal>

                        <Reveal delay={0.14} className="ct-social">
                            <span className="ct-social-label">Find me online</span>
                            <ul>
                                {SOCIALS.map((s) => (
                                    <li key={s.label}>
                                        <a
                                            href={s.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={s.label}
                                            title={s.label}
                                            style={{ '--b': s.brand }}
                                        >
                                            {s.icon}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            <button
                                type="button"
                                className="ct-card-link"
                                onClick={() => window.dispatchEvent(new Event('open-business-card'))}
                            >
                                <span className="ct-card-ico" aria-hidden="true"><FaQrcode /></span>
                                <span className="ct-card-text">
                                    <strong>Digital business card</strong>
                                    <small>Scan the QR or save my contact in one tap</small>
                                </span>
                                <FaArrowRight className="ct-method-arrow" aria-hidden="true" />
                            </button>
                        </Reveal>
                    </aside>

                    {/* ================= RIGHT: form ================= */}
                    <Reveal delay={0.1} className="ct-form-wrap" id="contactForm">
                        <form onSubmit={handleSubmit} className="ct-form" noValidate={false}>
                            <div className="ct-form-head">
                                <h3>Get in touch</h3>
                                <p>Fill this in and I&rsquo;ll get back to you.</p>
                            </div>

                            <fieldset className="ct-topics">
                                <legend>What&rsquo;s this about? <em>(optional)</em></legend>
                                <div className="ct-topic-row">
                                    {TOPICS.map((t) => (
                                        <button
                                            key={t}
                                            type="button"
                                            className={`ct-topic ${topic === t ? 'is-active' : ''}`}
                                            aria-pressed={topic === t}
                                            onClick={() => setTopic(topic === t ? '' : t)}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                            </fieldset>

                            {/* Honeypot Field */}
                            <input type="text" name="botCheck" style={{ display: 'none' }} value={formData.botCheck} onChange={handleChange} tabIndex="-1" autoComplete="off" />

                            <div className="ct-row">
                                <div className="ct-field">
                                    <input id="name" name="name" required type="text" placeholder=" " autoComplete="name"
                                        value={formData.name} onChange={handleChange} />
                                    <label htmlFor="name">Full name</label>
                                    <FaRegUser className="ct-ico" aria-hidden="true" />
                                    <FaCheck className="ct-ok" aria-hidden="true" />
                                </div>
                                <div className="ct-field">
                                    <input id="Email" name="email" required type="email" placeholder=" " autoComplete="email"
                                        value={formData.email} onChange={handleChange} />
                                    <label htmlFor="Email">Email</label>
                                    <FaRegEnvelope className="ct-ico" aria-hidden="true" />
                                    <FaCheck className="ct-ok" aria-hidden="true" />
                                </div>
                            </div>

                            <div className="ct-field">
                                <input id="phone" name="phone" type="tel" placeholder=" " autoComplete="tel"
                                    value={formData.phone} onChange={handleChange} />
                                <label htmlFor="phone">Phone no. (optional)</label>
                                <FaPhoneAlt className="ct-ico" aria-hidden="true" />
                            </div>
                            <p className="ct-note" id="emailHelp">
                                I&rsquo;ll never share your email &amp; phone with anyone else.
                            </p>

                            <div className="ct-field ct-field-area" id="scroll">
                                <textarea id="message" name="message" required placeholder=" " rows="5"
                                    value={formData.message} onChange={handleChange} />
                                <label htmlFor="message">Type your message...</label>
                                <FaRegCommentDots className="ct-ico" aria-hidden="true" />
                                <span className="ct-count" aria-hidden="true">{formData.message.length}</span>
                            </div>

                            {/* Visual CAPTCHA Verification */}
                            <div className="ct-captcha">
                                <div className="ct-captcha-row">
                                    <canvas
                                        ref={captchaCanvasRef}
                                        width="160"
                                        height="42"
                                        className="ct-captcha-canvas"
                                        aria-label="CAPTCHA image"
                                    />
                                    <button
                                        type="button"
                                        className="ct-captcha-refresh"
                                        onClick={generateCaptcha}
                                        title="Get new CAPTCHA code"
                                        aria-label="Refresh CAPTCHA"
                                    >
                                        <IoRefreshOutline size={20} />
                                    </button>
                                </div>
                                <div className="ct-field ct-field-captcha">
                                    <input
                                        id="captchaInput"
                                        name="captchaInput"
                                        type="text"
                                        required
                                        placeholder=" "
                                        autoComplete="off"
                                        value={captchaInput}
                                        onChange={(e) => {
                                            setCaptchaInput(e.target.value);
                                            if (captchaError) setCaptchaError('');
                                        }}
                                    />
                                    <label htmlFor="captchaInput">Enter CAPTCHA code</label>
                                    <FaShieldAlt className="ct-ico" aria-hidden="true" />
                                </div>
                                {captchaError && (
                                    <div className="ct-error-text" role="alert">{captchaError}</div>
                                )}
                            </div>

                            <button className={`ct-send ${sending ? 'is-sending' : ''}`} type="submit" disabled={sending}>
                                <span className="ct-send-ico"><FaPaperPlane aria-hidden="true" /></span>
                                <span>{sending ? 'Sending...' : 'Send message'}</span>
                            </button>

                            {status === 'error' && (
                                <div className="ct-alert" role="alert">
                                    Failed to send message. Please try again.
                                </div>
                            )}
                        </form>

                        {/* Success state: stays until dismissed (the old message vanished after 2s) */}
                        <AnimatePresence>
                            {status === 'success' && (
                                <motion.div
                                    className="ct-success"
                                    role="status"
                                    initial={reduce ? false : { opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <motion.svg className="ct-check" viewBox="0 0 52 52" aria-hidden="true">
                                        <motion.circle
                                            cx="26" cy="26" r="24" fill="none" strokeWidth="2.5"
                                            initial={reduce ? false : { pathLength: 0 }}
                                            animate={{ pathLength: 1 }}
                                            transition={{ duration: 0.6, ease: 'easeOut' }}
                                        />
                                        <motion.path
                                            d="M15 27l8 8 14-16" fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
                                            initial={reduce ? false : { pathLength: 0 }}
                                            animate={{ pathLength: 1 }}
                                            transition={{ duration: 0.45, delay: 0.5, ease: 'easeOut' }}
                                        />
                                    </motion.svg>
                                    <h3>Message sent successfully!</h3>
                                    <p>Thanks for reaching out. I&rsquo;ll get back to you soon.</p>
                                    <button type="button" className="ct-again" onClick={() => setStatus('')}>
                                        Send another message
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Reveal>
                </div>
            </div>
        </section>
    );
};

export default Contact;
