import React, { useEffect, useRef, useState } from "react";
import { Helmet } from 'react-helmet-async';
import { Link, useLocation } from 'react-router-dom';
import {
    motion,
    useInView,
    useMotionValue,
    useReducedMotion,
    useSpring,
    useTransform,
} from 'framer-motion';
import Contact from './contact';
import {
    FaGithub, FaLinkedinIn, FaInstagram, FaEye, FaArrowRight, FaArrowDown,
    FaPython, FaReact, FaNodeJs, FaJava, FaGitAlt, FaFire, FaBrain, FaMousePointer,
} from 'react-icons/fa';
import { FaXTwitter } from 'react-icons/fa6';
import {
    SiMongodb, SiTensorflow, SiOpencv, SiFlask, SiArduino,
    SiJavascript, SiCplusplus, SiPytorch,
} from 'react-icons/si';
import TypingEffect from '../JS/TypingEffect';
import MatterCanvas from '../JS/Matter';
import ResumeModal from './ResumeModal';
import '../style/homeV2.css';

/* ------------------------------------------------------------------ data */

const STATS = [
    { to: 6, suffix: '+', label: 'Projects built' },
    { to: 20, suffix: '+', label: 'Technologies' },
    { to: 3, suffix: '', label: 'Domains: AI, Web & IoT' },
    { text: 'SIH 2026', label: 'Hackathon project' },
];

const TECH = [
    { name: 'Python', icon: <FaPython /> },
    { name: 'React', icon: <FaReact /> },
    { name: 'Node.js', icon: <FaNodeJs /> },
    { name: 'MongoDB', icon: <SiMongodb /> },
    { name: 'JavaScript', icon: <SiJavascript /> },
    { name: 'TensorFlow', icon: <SiTensorflow /> },
    { name: 'PyTorch', icon: <SiPytorch /> },
    { name: 'OpenCV', icon: <SiOpencv /> },
    { name: 'Flask', icon: <SiFlask /> },
    { name: 'C++', icon: <SiCplusplus /> },
    { name: 'Java', icon: <FaJava /> },
    { name: 'Arduino', icon: <SiArduino /> },
    { name: 'Git', icon: <FaGitAlt /> },
];

const CAPABILITIES = [
    {
        title: 'AI & Computer Vision',
        text: 'Detection pipelines with YOLO, OpenCV and TensorFlow / PyTorch, served to the web as fast APIs.',
        tags: ['YOLOv8', 'OpenCV', 'PyTorch'],
    },
    {
        title: 'Full-Stack Web',
        text: 'Responsive React frontends backed by Node, Express or Flask services and MongoDB.',
        tags: ['React', 'Node.js', 'MongoDB'],
    },
    {
        title: 'IoT & Embedded',
        text: 'Arduino prototypes with sensor arrays and haptic feedback for real-world assistive tech.',
        tags: ['Arduino', 'C++', 'Sensors'],
    },
];

const FEATURED = [
    {
        title: 'AI Forest Fire & Smoke Detection',
        label: 'AI / Computer Vision',
        color: '#10b981',
        icon: <FaFire />,
        desc: 'Real-time wildfire and smoke detection using YOLO & MobileNet-SSD served through a Flask API.',
        tech: ['Python', 'YOLOv8', 'OpenCV', 'Flask'],
        github: 'https://github.com/devv-koushik/Fire-detecction-Flask-Group-Proj-',
    },
    {
        title: 'SIH 2026: UniScheduler AI',
        label: 'Hackathon / AI',
        color: '#f59e0b',
        icon: <FaBrain />,
        desc: 'University timetable scheduling with heuristic constraint optimization for multi-department setups.',
        tech: ['Python', 'React', 'Node.js', 'Express'],
        github: 'https://github.com/devv-koushik/SIH-2026---Unischeduler-AI',
    },
    {
        title: 'PassOP: Encrypted Password Vault',
        label: 'Full-Stack Web',
        color: '#38bdf8',
        icon: <FaReact />,
        desc: 'Credential vault with client-side hashing, reactive filtering and a persistent MongoDB backend.',
        tech: ['React', 'Express', 'MongoDB', 'Tailwind'],
        github: 'https://github.com/devv-koushik/passop',
    },
];

/* --------------------------------------------------------------- helpers */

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

const CountUp = ({ to, suffix = '' }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-40px' });
    const reduce = useReducedMotion();
    const [n, setN] = useState(0);

    useEffect(() => {
        if (reduce) { setN(to); return undefined; }
        if (!inView) return undefined;
        let raf;
        let start;
        const step = (t) => {
            if (!start) start = t;
            const p = Math.min((t - start) / 1100, 1);
            setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
            if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
        return () => cancelAnimationFrame(raf);
    }, [inView, reduce, to]);

    return <span ref={ref}>{n}{suffix}</span>;
};

const SectionHead = ({ index, label, title, children }) => (
    <Reveal className="hm-head">
        <span className="hm-eyebrow"><b>{index}</b> / {label}</span>
        <h2>{title}</h2>
        {children && <p>{children}</p>}
    </Reveal>
);

/* ------------------------------------------------------------- component */

const Home = () => {
    const reduce = useReducedMotion();
    const [isMobile, setIsMobile] = useState(false);
    const [isResumeOpen, setIsResumeOpen] = useState(false);
    const location = useLocation();

    // Smooth 3D tilt for the portrait (motion values: no re-render on mouse move)
    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const rotX = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 150, damping: 18 });
    const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 150, damping: 18 });

    const handlePhotoMove = (e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
    };
    const handlePhotoLeave = () => { mx.set(0); my.set(0); };

    // Spotlight glow that follows the cursor inside a work panel
    const handleSpot = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
    };

    // Scroll to the contact section when navigating to /#contact
    useEffect(() => {
        if (location.hash === '#contact') {
            const t = setTimeout(() => {
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
            }, 400);
            return () => clearTimeout(t);
        }
        return undefined;
    }, [location.hash, location.key]);

    useEffect(() => {
        const checkMobile = () => setIsMobile(window.innerWidth <= 768);
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, []);

    const goTo = (id) => (e) => {
        e.preventDefault();
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="hm">
            <Helmet>
                <title>Home - Koushik Bhowmick | Full-Stack & AI Developer</title>
                <meta name="description" content="Koushik Bhowmick's Portfolio - Explore projects, skills, and the interactive developer terminal." />
            </Helmet>

            {/* Physics playground (fixed, behind everything). Unchanged. */}
            {!isMobile && <MatterCanvas />}

            {/* Phones: Matter canvas is off for performance, so show light CSS-only drifting shapes instead */}
            {isMobile && (
                <div className="hm-shapes" aria-hidden="true">
                    <span className="hm-shape s1" />
                    <span className="hm-shape s2" />
                    <span className="hm-shape s3" />
                    <span className="hm-shape s4" />
                    <span className="hm-shape s5" />
                    <span className="hm-shape s6" />
                </div>
            )}

            {/* ============ HERO ============ */}
            <section className="hm-hero">
                <div className="hm-hero-inner">
                    <div className="hm-copy">
                        <Reveal className="hm-status">
                            <span className="hm-pulse" aria-hidden="true" />
                            Open to Internships &amp; Freelance Opportunities
                        </Reveal>

                        <Reveal delay={0.05} as="p" className="hm-hello">Hi, I&rsquo;m</Reveal>

                        <Reveal delay={0.1} as="h1" className="hm-name">
                            <span>Koushik</span>
                            <span className="hm-outline">Bhowmick<i>.</i></span>
                        </Reveal>

                        <Reveal delay={0.16} className="hm-role">
                            <span className="hm-role-lead">I&rsquo;m a</span>
                            <TypingEffect />
                        </Reveal>

                        <Reveal delay={0.2} as="p" className="hm-bio">
                            Full-Stack Developer &amp; AI Enthusiast crafting responsive web experiences and
                            intelligent computer vision applications. B.Sc. in Computer Science (AI) at UEM.
                        </Reveal>

                        <Reveal delay={0.26} className="hm-actions">
                            <a href="#contact" className="hm-btn hm-btn-solid" onClick={goTo('contact')}>
                                Contact me <FaArrowRight aria-hidden="true" />
                            </a>
                            <button type="button" className="hm-btn hm-btn-ghost" onClick={() => setIsResumeOpen(true)}>
                                <FaEye aria-hidden="true" /> Preview CV
                            </button>
                            <span className="hm-socials">
                                <a href="https://www.linkedin.com/in/koushik-bhowmick-a832a5319/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedinIn /></a>
                                <a href="https://github.com/devv-koushik" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FaGithub /></a>
                                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="X / Twitter"><FaXTwitter /></a>
                                <a href="https://www.instagram.com/koush__iik/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram /></a>
                            </span>
                        </Reveal>
                    </div>

                    <Reveal delay={0.15} className="hm-visual">
                        <motion.div
                            className="hm-photo"
                            onMouseMove={handlePhotoMove}
                            onMouseLeave={handlePhotoLeave}
                            style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 900 }}
                        >
                            <img alt="Koushik Bhowmick" src="/assets/mee.webp" decoding="async" />
                        </motion.div>
                    </Reveal>
                </div>

                <div className="hm-hero-foot">
                    {!isMobile ? (
                        <span className="hm-hint">
                            <FaMousePointer aria-hidden="true" /> Move your cursor. The shapes follow.
                        </span>
                    ) : <span />}
                    <a href="#work" className="hm-scroll" onClick={goTo('work')}>
                        Scroll <FaArrowDown aria-hidden="true" />
                    </a>
                </div>
            </section>

            {/* ============ STATS ============ */}
            <Reveal className="hm-stats" aria-label="Highlights">
                {STATS.map((s) => (
                    <div key={s.label}>
                        <b>{s.text ? s.text : <CountUp to={s.to} suffix={s.suffix} />}</b>
                        <span>{s.label}</span>
                    </div>
                ))}
            </Reveal>

            {/* ============ TECH TICKER ============ */}
            <div className="hm-ticker" aria-label="Technologies">
                <ul className="hm-ticker-track">
                    {[...TECH, ...TECH].map((t, i) => (
                        <li key={`${t.name}-${i}`} aria-hidden={i >= TECH.length ? 'true' : undefined}>
                            {t.icon}<span>{t.name}</span>
                        </li>
                    ))}
                </ul>
            </div>

            {/* ============ WHAT I DO ============ */}
            <section className="hm-section" aria-label="What I build">
                <SectionHead index="01" label="Expertise" title="What I build.">
                    Three areas where I like to go from idea to something that actually runs.
                </SectionHead>
                <div className="hm-do">
                    {CAPABILITIES.map((c, i) => (
                        <Reveal key={c.title} delay={i * 0.08} as="article" className="hm-do-item">
                            <span className="hm-do-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                            <h3>{c.title}</h3>
                            <p>{c.text}</p>
                            <ul>{c.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* ============ FEATURED WORK ============ */}
            <section className="hm-section" id="work" aria-label="Featured work">
                <SectionHead index="02" label="Work" title="Featured work.">
                    A few things I&rsquo;ve built across AI, full-stack and embedded systems.
                </SectionHead>

                <div className="hm-works">
                    {FEATURED.map((p, i) => (
                        <Reveal
                            key={p.title}
                            delay={i * 0.1}
                            as="article"
                            className="hm-work"
                            style={{ '--accent': p.color }}
                            onMouseMove={handleSpot}
                        >
                            <span className="hm-work-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                            <div className="hm-work-top">
                                <span className="hm-work-ico" aria-hidden="true">{p.icon}</span>
                                <span className="hm-work-label">{p.label}</span>
                            </div>
                            <h3>{p.title}</h3>
                            <p>{p.desc}</p>
                            <ul className="hm-tags">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul>
                            <a href={p.github} target="_blank" rel="noopener noreferrer" className="hm-work-link">
                                <FaGithub aria-hidden="true" /> View on GitHub <FaArrowRight aria-hidden="true" />
                            </a>
                        </Reveal>
                    ))}
                </div>

                <Reveal className="hm-more-wrap">
                    <Link to="/about" className="hm-btn hm-btn-ghost">
                        See all projects <FaArrowRight aria-hidden="true" />
                    </Link>
                </Reveal>
            </section>

            <Contact />

            <footer>
                <div className="bottom-text">
                    <p>Copyright © {new Date().getFullYear()} Koushik Bhowmick. All rights reserved.</p>
                </div>
            </footer>

            {/* In-page Resume Modal Viewer */}
            <ResumeModal isOpen={isResumeOpen} onClose={() => setIsResumeOpen(false)} />
        </div>
    );
};

export default Home;
