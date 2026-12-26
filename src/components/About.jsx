import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
    motion,
    AnimatePresence,
    useScroll,
    useSpring,
    useReducedMotion,
} from 'framer-motion';
import {
    FaDownload, FaGithub, FaGraduationCap, FaBriefcase, FaBookOpen,
    FaFire, FaRobot, FaBrain, FaPlus, FaMinus, FaMedal, FaCode, FaFlask, FaSatelliteDish,
} from 'react-icons/fa';
import { FaArrowUpRightFromSquare } from 'react-icons/fa6';
import { SiPython, SiArduino } from 'react-icons/si';
import '../style/About.css';

/* ---------------------------------------------------------------- data */

const PROJECTS_DATA = [
    {
        id: 'dumpsentry',
        title: 'DumpSentry: Drone-Based Illegal Dumping Detection',
        category: 'ai',
        categoryLabel: 'AI + Hardware / Innovation Project',
        badgeColor: '#a78bfa',
        description: 'A hardware + software innovation project (3rd year, in development). A surveillance drone captures aerial images with GPS, a YOLOv11 model detects and classifies waste, and a geospatial rule engine decides whether it is a violation and routes evidence to the responsible civic authority. Publication is planned once the work is complete.',
        tech: ['YOLOv11', 'PyTorch', 'FastAPI', 'React', 'Node.js', 'MongoDB', 'Drone + GPS'],
        github: 'https://github.com/devv-koushik/DumpSentry---illegal-dumping-detection',
        icon: <FaSatelliteDish color="#a78bfa" />,
    },
    {
        id: 'forest-fire',
        title: 'AI Forest Fire & Smoke Detection',
        category: 'ai',
        categoryLabel: 'AI / Computer Vision',
        badgeColor: '#10b981',
        description: 'Real-time computer vision emergency warning system leveraging YOLO & MobileNet-SSD with Flask API to detect wildfire flames and smoke from aerial feeds.',
        tech: ['Python', 'YOLOv8', 'OpenCV', 'Flask', 'Deep Learning'],
        github: 'https://github.com/devv-koushik/Fire-detecction-Flask-Group-Proj-',
        icon: <FaFire color="#ef4444" />,
    },
    {
        id: 'sih-unischeduler',
        title: 'SIH 2026: UniScheduler AI & Setu',
        category: 'ai',
        categoryLabel: 'Hackathon / AI',
        badgeColor: '#f59e0b',
        description: 'Smart India Hackathon project solving multi-department university timetable scheduling with heuristic constraint optimization, paired with Setu community platform.',
        tech: ['Python', 'AI Heuristics', 'React', 'Node.js', 'Express'],
        github: 'https://github.com/devv-koushik/SIH-2026---Unischeduler-AI',
        icon: <FaBrain color="#f59e0b" />,
    },
    {
        id: 'daily-digest',
        title: 'Daily Digest Email Automation',
        category: 'ai',
        categoryLabel: 'Python & Automation',
        badgeColor: '#a855f7',
        description: 'Automated news, weather intelligence, and personalized data scraping pipeline that compiles and dispatches scheduled newsletters with SMTP.',
        tech: ['Python', 'Pandas', 'Scikit-learn', 'SMTP', 'Cron'],
        github: 'https://github.com/devv-koushik/Daily-Digest-Email-Python-Project-',
        icon: <SiPython color="#3b82f6" />,
    },
    {
        id: 'portfolio-hub',
        title: 'Creative 3D Interactive Portfolio',
        category: 'web',
        categoryLabel: 'Creative Dev / Frontend',
        badgeColor: '#ec4899',
        description: 'High-performance portfolio hub engineered with a 2D physics gravity canvas (Matter.js), Lenis inertia scroll, Framer Motion, and a developer CLI terminal.',
        tech: ['React 19', 'Matter.js', 'Framer Motion', 'Lenis', 'REST API'],
        github: 'https://github.com/devv-koushik/Portfolio-frontend-',
        icon: <FaRobot color="#ec4899" />,
    },
    {
        id: 'smart-glasses',
        title: 'Smart Assistive Glasses Prototype',
        category: 'iot',
        categoryLabel: 'IoT & Embedded',
        badgeColor: '#06b6d4',
        description: 'Wearable navigation aid engineered with Arduino microcontroller and ultrasonic distance sensors providing real-time audio/haptic obstacle cues for the visually impaired.',
        tech: ['Arduino', 'C++', 'Ultrasonic Sensors', 'Embedded IoT'],
        github: 'https://github.com/devv-koushik',
        icon: <SiArduino color="#06b6d4" />,
    },
];

const FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'ai', label: 'AI & Vision' },
    { id: 'web', label: 'Full-Stack' },
    { id: 'iot', label: 'IoT' },
];

const JOURNEY = [
    {
        tag: 'Education',
        title: 'B.Tech in CSE (AI)',
        text: 'University of Engineering & Management, Kolkata. Expected graduation 2028. Deep Learning, Computer Vision, DSA, Cloud & Database Systems.',
        icon: <FaGraduationCap />,
    },
    {
        tag: 'Innovation Project',
        title: 'DumpSentry: Drone-Based Dumping Detection',
        text: 'A 3rd-year hardware + software project combining drones, computer vision and geospatial rules. In development, with publication planned.',
        icon: <FaSatelliteDish />,
    },
    {
        tag: 'Competition',
        title: 'SIH 2026 Internal Round Finalist',
        text: 'Qualified with UniScheduler AI, a constraint-based timetable solver for multi-department universities.',
        icon: <FaMedal />,
    },
    {
        tag: 'Open Source',
        title: 'Active GitHub Contributor',
        text: 'Consistently shipping repositories at @devv-koushik, from CV pipelines to full-stack apps.',
        icon: <FaGithub />,
    },
    {
        tag: 'Practice',
        title: 'LeetCode Problem Solver',
        text: 'Regular practice across Data Structures, Dynamic Programming & Algorithms.',
        icon: <FaCode />,
    },
    {
        tag: 'Research',
        title: 'Paper Presentation at UEM',
        text: 'Presented a research paper on “NANOTECH FOR GREEN FUTURE”.',
        icon: <FaFlask />,
    },
    {
        tag: 'Internship',
        title: '4-Week Internship at IEDC, IEM Kolkata',
        text: 'Completed a 4-week internship at the Innovation and Entrepreneurship Development Center (IEDC), Department of CSE (AI) and CSE (AI & ML), IEM / UEM Kolkata (April 2026).',
        icon: <FaBriefcase />,
    },
];

const CERTS = [
    {
        name: '4-Week Internship — IEDC (CSE AI & AI & ML)',
        issuer: 'IEM / UEM Kolkata · April 2026',
        file: '/assets/Documents/IEDC_Internship_Certificate.jpg',
        download: 'Koushik_IEDC_Internship_Certificate.jpg',
        label: 'IMG',
    },
    {
        name: 'Developing Soft Skills and Personality',
        issuer: 'IIT Kanpur · NPTEL Verified',
        file: '/assets/Documents/Developing Soft Skills and Personality.pdf',
        download: 'Koushik_NPTEL_SoftSkills.pdf',
    },
    {
        name: 'Introduction to Programming in C',
        issuer: 'IIT Kharagpur · NPTEL Verified',
        file: '/assets/Documents/Introduction to Programming in C.pdf',
        download: 'Koushik_NPTEL_C_Programming.pdf',
    },
    {
        name: 'Programming in Java',
        issuer: 'IIT Kharagpur · NPTEL Elite + Silver (82%) · Jan–Apr 2026',
        file: '/assets/Documents/Programming in Java.pdf',
        download: 'Koushik_NPTEL_Java.pdf',
    },
    {
        name: 'The Joy of Computing using Python',
        issuer: 'IIT Madras · NPTEL Elite + Silver (81%) · Jan–Apr 2026',
        file: '/assets/Documents/The Joy of Computing using Python.pdf',
        download: 'Koushik_NPTEL_Python.pdf',
    },
];

const RADAR = [
    'YOLOv8 & OpenCV',
    'Next.js 15 & React 19',
    'Agentic AI & LLMs',
    'TensorRT & Quantization',
    'Microservices & Docker',
];

/* ------------------------------------------------------------- helpers */

const Reveal = ({ children, delay = 0, className = '', as = 'div', ...rest }) => {
    const reduce = useReducedMotion();
    const Tag = motion[as];
    return (
        <Tag
            {...rest}
            className={className}
            initial={reduce ? false : { opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
        >
            {children}
        </Tag>
    );
};

const SectionHead = ({ index, label, title, children }) => (
    <Reveal className="ab-head">
        <span className="ab-eyebrow"><b>{index}</b> / {label}</span>
        <h2 className="ab-h2">{title}</h2>
        {children && <p className="ab-lead">{children}</p>}
    </Reveal>
);

/* ----------------------------------------------------------- component */

const About = () => {
    const reduce = useReducedMotion();
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [openId, setOpenId] = useState(PROJECTS_DATA[0].id);
    const [currentTime, setCurrentTime] = useState('');

    // Live Kolkata time (IST / UTC+5:30)
    useEffect(() => {
        const tick = () => {
            setCurrentTime(
                new Date().toLocaleTimeString('en-US', {
                    timeZone: 'Asia/Kolkata',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: true,
                })
            );
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, []);

    // Timeline progress line
    const tlRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: tlRef,
        offset: ['start 70%', 'end 60%'],
    });
    const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });

    const filtered = selectedCategory === 'all'
        ? PROJECTS_DATA
        : PROJECTS_DATA.filter((p) => p.category === selectedCategory);

    const pickFilter = (id) => {
        setSelectedCategory(id);
        const next = id === 'all' ? PROJECTS_DATA : PROJECTS_DATA.filter((p) => p.category === id);
        setOpenId(next[0] ? next[0].id : null);
    };

    return (
        <div className="about-page-wrapper ab">
            <Helmet>
                <title>About - Koushik Bhowmick | Journey & Experience</title>
                <meta name="description" content="Learn more about Koushik Bhowmick, a Full-Stack and AI Developer building scalable web systems and computer vision solutions." />
            </Helmet>

            {/* ============ 01 HERO ============ */}
            <header className="ab-hero">
                <div className="ab-hero-grid" aria-hidden="true" />

                <Reveal className="ab-status">
                    <span className="ab-pulse" aria-hidden="true" />
                    Open to work
                    <span className="ab-status-sep" />
                    <span className="ab-mono">IST {currentTime || '--:--:--'}</span>
                </Reveal>

                <Reveal delay={0.05} as="h1" className="ab-hero-title">
                    <span className="ab-line-solid">AI that sees.</span>
                    <span className="ab-line-outline">Web that scales<i>.</i></span>
                </Reveal>

                <Reveal delay={0.12} className="ab-hero-row">
                    <p className="ab-hero-sub">
                        I&rsquo;m <strong>Koushik Bhowmick</strong>, a B.Tech, CSE (AI) student from
                        Kolkata. I turn deep neural architectures like YOLO &amp; CNNs into fast, reactive
                        products people can actually use.
                    </p>
                    <div className="ab-cta">
                        <a href="/assets/My_CV.pdf" download="Koushik_Bhowmick_CV.pdf" className="ab-btn ab-btn-solid">
                            <FaDownload aria-hidden="true" /> Download CV
                        </a>
                        <a href="https://github.com/devv-koushik" target="_blank" rel="noreferrer" className="ab-btn ab-btn-ghost">
                            <FaGithub aria-hidden="true" /> @devv-koushik
                        </a>
                    </div>
                </Reveal>

                <Reveal delay={0.18} as="dl" className="ab-meta">
                    <div><dt>Based in</dt><dd>Kolkata, India</dd></div>
                    <div><dt>Studying</dt><dd>B.Tech, CSE (AI), UEM</dd></div>
                    <div><dt>Graduating</dt><dd>2028</dd></div>
                    <div><dt>Availability</dt><dd>Worldwide remote &amp; hybrid</dd></div>
                </Reveal>
            </header>

            {/* ============ 02 PROFILE ============ */}
            <section className="ab-section ab-profile">
                <div className="ab-profile-text">
                    <SectionHead index="01" label="Profile" title="Passionate technologist crafting next-gen solutions." />
                    <Reveal delay={0.08}>
                        <p className="ab-body">
                            My workflow bridges deep neural architectures with reactive, high-performance web
                            frontends. I take ideas from mathematical concepts to production-grade deployments,
                            and I am happiest when a model, an API and an interface all ship together.
                        </p>
                        <ul className="ab-hashtags" aria-label="Focus areas">
                            <li>#computer-vision</li>
                            <li>#full-stack</li>
                            <li>#edge-inference</li>
                            <li>#rest-apis</li>
                        </ul>
                    </Reveal>
                </div>

                <Reveal delay={0.1} className="ab-code" aria-label="Profile as code">
                    <div className="ab-code-bar">
                        <span className="ab-dots" aria-hidden="true"><i /><i /><i /></span>
                        <span className="ab-code-tab">about.ts</span>
                    </div>
                    <pre className="ab-code-body"><code>
                        <span className="ab-ln"><span className="c">{'// who, in 9 lines'}</span></span>
                        <span className="ab-ln"><span className="k">const</span> koushik = {'{'}</span>
                        <span className="ab-ln">  <span className="p">role</span>: <span className="s">&quot;Full-Stack &amp; AI Developer&quot;</span>,</span>
                        <span className="ab-ln">  <span className="p">base</span>: <span className="s">&quot;Kolkata, India&quot;</span>,</span>
                        <span className="ab-ln">  <span className="p">studying</span>: <span className="s">&quot;B.Tech, CSE (AI) @ UEM&quot;</span>,</span>
                        <span className="ab-ln">  <span className="p">stack</span>: [<span className="s">&quot;React&quot;</span>, <span className="s">&quot;Python&quot;</span>, <span className="s">&quot;Flask&quot;</span>, <span className="s">&quot;YOLOv8&quot;</span>],</span>
                        <span className="ab-ln">  <span className="p">repos</span>: <span className="n">15</span>,</span>
                        <span className="ab-ln">  <span className="p">openToWork</span>: <span className="n">true</span>,</span>
                        <span className="ab-ln">{'}'};</span>
                    </code></pre>
                    <div className="ab-code-status">
                        <span>TypeScript</span>
                        <span className="ab-mono">IST {currentTime || '--:--:--'}</span>
                    </div>
                </Reveal>
            </section>

            {/* ============ STATS BAND ============ */}
            <Reveal className="ab-stats">
                <div><b>{PROJECTS_DATA.length}</b><span>Featured projects</span></div>
                <div><b>15+</b><span>GitHub repositories</span></div>
                <div><b>4</b><span>NPTEL courses</span></div>
                <div><b>3</b><span>Domains: AI · Web · IoT</span></div>
            </Reveal>

            {/* ============ RADAR MARQUEE ============ */}
            <div className="ab-marquee" role="group" aria-label="Currently exploring">
                <span className="ab-marquee-label">Now exploring</span>
                <div className="ab-marquee-viewport">
                    <ul className="ab-marquee-track">
                        {[...RADAR, ...RADAR].map((item, i) => (
                            <li key={`${item}-${i}`} aria-hidden={i >= RADAR.length ? 'true' : undefined}>{item}</li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* ============ 03 PROJECTS ============ */}
            <section className="ab-section" id="projects-showcase">
                <SectionHead index="02" label="Work" title="Selected projects">
                    Production apps, hackathon builds and AI experiments, straight from GitHub.
                </SectionHead>

                <div className="ab-filters" role="tablist" aria-label="Filter projects">
                    {FILTERS.map((f) => {
                        const count = f.id === 'all'
                            ? PROJECTS_DATA.length
                            : PROJECTS_DATA.filter((p) => p.category === f.id).length;
                        return (
                            <button
                                key={f.id}
                                role="tab"
                                aria-selected={selectedCategory === f.id}
                                className={`ab-filter ${selectedCategory === f.id ? 'is-active' : ''}`}
                                onClick={() => pickFilter(f.id)}
                            >
                                {f.label}<sup>{count}</sup>
                            </button>
                        );
                    })}
                </div>

                <ol className="ab-projects">
                    {filtered.map((p, i) => {
                        const open = openId === p.id;
                        return (
                            <li key={p.id} className={`ab-proj ${open ? 'is-open' : ''}`}>
                                <button
                                    className="ab-proj-head"
                                    aria-expanded={open}
                                    aria-controls={`panel-${p.id}`}
                                    onClick={() => setOpenId(open ? null : p.id)}
                                >
                                    <span className="ab-proj-num">{String(i + 1).padStart(2, '0')}</span>
                                    <span className="ab-proj-title">{p.title}</span>
                                    <span className="ab-proj-cat">
                                        <i style={{ background: p.badgeColor }} aria-hidden="true" />
                                        {p.categoryLabel}
                                    </span>
                                    <span className="ab-proj-toggle" aria-hidden="true">
                                        {open ? <FaMinus /> : <FaPlus />}
                                    </span>
                                </button>

                                <AnimatePresence initial={false}>
                                    {open && (
                                        <motion.div
                                            id={`panel-${p.id}`}
                                            className="ab-proj-panel"
                                            initial={reduce ? false : { height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                                            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                                        >
                                            <div className="ab-proj-body">
                                                <span className="ab-proj-icon" aria-hidden="true">{p.icon}</span>
                                                <div className="ab-proj-info">
                                                    <p>{p.description}</p>
                                                    <ul className="ab-tags">
                                                        {p.tech.map((t) => <li key={t}>{t}</li>)}
                                                    </ul>
                                                </div>
                                                {p.github && (
                                                    <a
                                                        href={p.github}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="ab-proj-link"
                                                    >
                                                        View source <FaArrowUpRightFromSquare aria-hidden="true" size={12} />
                                                    </a>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </li>
                        );
                    })}
                </ol>
            </section>

            {/* ============ 04 JOURNEY ============ */}
            <section className="ab-section ab-journey">
                <div className="ab-journey-side">
                    <SectionHead index="03" label="Journey" title="Milestones & achievements">
                        Recognitions, competitive problem solving and research, in the order they stack up.
                    </SectionHead>
                </div>

                <div className="ab-tl" ref={tlRef}>
                    <span className="ab-tl-rail" aria-hidden="true">
                        <motion.span className="ab-tl-fill" style={{ scaleY: reduce ? 1 : fill }} />
                    </span>
                    <ol className="ab-tl-list">
                    {JOURNEY.map((m) => (
                        <Reveal as="li" className="ab-tl-item" key={m.title}>
                            <span className="ab-tl-dot" aria-hidden="true">{m.icon}</span>
                            <div>
                                <span className="ab-tl-tag">{m.tag}</span>
                                <h3>{m.title}</h3>
                                <p>{m.text}</p>
                            </div>
                        </Reveal>
                    ))}
                    </ol>
                </div>
            </section>

            {/* ============ 05 CERTS ============ */}
            <section className="ab-section ab-certs">
                <SectionHead index="04" label="Learning" title="Certified coursework">
                    <FaBookOpen aria-hidden="true" className="ab-inline-ico" /> Verified internship and NPTEL coursework.
                </SectionHead>
                <ul className="ab-ledger">
                    {CERTS.map((c) => (
                        <Reveal as="li" className="ab-ledger-row" key={c.name}>
                            <div>
                                <strong>{c.name}</strong>
                                <span>{c.issuer}</span>
                            </div>
                            {c.file ? (
                                <a
                                    href={c.file}
                                    download={c.download}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="ab-ledger-link"
                                    title="Download certificate"
                                >
                                    <FaDownload aria-hidden="true" /> {c.label || 'PDF'}
                                </a>
                            ) : (
                                <span className="ab-ledger-done">Verified</span>
                            )}
                        </Reveal>
                    ))}
                </ul>
            </section>

            {/* ============ CLOSING ============ */}
            <Reveal as="section" className="ab-outro">
                <p className="ab-outro-words" aria-label="Building. Learning. Breaking. Fixing. Repeating.">
                    <span>Building.</span>
                    <span>Learning.</span>
                    <span>Breaking.</span>
                    <span>Fixing.</span>
                    <span className="ab-outline">Repeating.</span>
                </p>
                <div className="ab-outro-side">
                    <p>
                        Have something that needs a model, an API and an interface?{' '}
                        <Link to="/contact" className="ab-talk-link">
                            Let&rsquo;s talk <FaArrowUpRightFromSquare aria-hidden="true" size={12} />
                        </Link>.
                    </p>
                    <div className="ab-cta">
                        <a href="https://github.com/devv-koushik" target="_blank" rel="noreferrer" className="ab-btn ab-btn-solid">
                            <FaGithub aria-hidden="true" /> View GitHub
                        </a>
                        <a href="/assets/My_CV.pdf" download="Koushik_Bhowmick_CV.pdf" className="ab-btn ab-btn-ghost">
                            <FaDownload aria-hidden="true" /> Download CV
                        </a>
                    </div>
                </div>
            </Reveal>
        </div>
    );
};

export default About;
