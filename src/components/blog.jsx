import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
    FaHeart, FaArrowRight, FaArrowLeft, FaTimes, FaRegClock, FaCheck,
    FaGithub, FaLinkedinIn, FaInstagram, FaMugHot,
} from 'react-icons/fa';
import { API_BASE_URL } from '../config';
import SupportModal, { isSupportEnabled } from './SupportModal';
import '../style/blog.css';

const API = `${API_BASE_URL}/api/blogs`;

/* ------------------------------------------------------------------- data */

const blogPosts = [
    {
        id: '1',
        tag: 'iot',
        title: 'Building a Smart Glasses Prototype with Arduino & Ultrasonic Sensors',
        summary: 'Assistive IoT hardware can transform mobility for the visually impaired. Here is how I designed an ultrasonic sensor array with haptic and audio telemetry...',
        fullText: 'Assistive IoT hardware can transform mobility for the visually impaired. In this project, I engineered a prototype combining Arduino microcontrollers, HC-SR04 ultrasonic distance sensors, and haptic feedback actuators. The system continuously polls peripheral distance, detects obstacles within a 2-meter proximity cone, and triggers intuitive pulse frequencies to guide the user safely. Building this taught me low-level C++ timing, power-efficient sensor polling, and human-centric hardware design.',
        image: '/assets/blog1.png',
        initialLikes: 84,
    },
    {
        id: '2',
        tag: 'auto',
        title: 'Automating Daily Digest Emails with Python & Pandas',
        summary: 'Tired of information overload, I engineered an automated cron pipeline that aggregates tech news, weather, and market signals into a clean daily brief...',
        fullText: 'In our hyperconnected world, information overload can derail productivity. To combat this, I built an automated Daily Digest engine using Python, BeautifulSoup, Pandas, and SMTP. The script schedules daily crons, scrapes curated headlines, structures the data into tabular analytics, and compiles a clean, responsive HTML email briefing. It was an exciting deep-dive into Python automation, data cleaning, and production scheduling.',
        image: '/assets/blog2.jpg',
        initialLikes: 62,
    },
    {
        id: '3',
        tag: 'ai',
        title: 'Demystifying YOLO Object Detection & CNNs for Real-Time Vision',
        summary: 'How modern single-stage object detectors process video streams at 30+ FPS for real-world applications like our AI Forest Fire Detection system...',
        fullText: 'Computer vision has evolved from manual feature engineering to deep Convolutional Neural Networks. During our work on the AI Forest Fire Detection system, we implemented YOLO (You Only Look Once) to achieve real-time flame and smoke classification. By framing detection as a single regression problem, YOLO processes frames at high inference speeds, enabling rapid alert dispatch. This post breaks down transfer learning, anchor boxes, and bounding box regression for real-world deployments.',
        image: '/assets/me1.webp',
        initialLikes: 95,
    },
    {
        id: '4',
        tag: 'web',
        title: 'How I Optimized Physics Animations with Matter.js and React',
        summary: 'Bringing canvas physics to life in React without dropping frames. A breakdown of rigid body simulation, gravity scaling, and responsive canvas sizing...',
        fullText: 'Interactive physics can make a developer portfolio unforgettable, but poorly optimized animation loops can throttle CPU and battery life. For my hero background, I implemented a 2D rigid-body simulation using Matter.js, integrated with React component lifecycles. By decoupling heavy DOM renders, capping simulation sub-steps, handling window resize debounces, and disabling the engine gracefully on mobile devices, we maintained a butter-smooth 60 FPS without UI jank.',
        image: '/assets/blog4.jpg',
        initialLikes: 73,
    },
];

const TOPICS = [
    { id: 'all', label: 'All stories' },
    { id: 'ai', label: 'AI & Vision' },
    { id: 'iot', label: 'IoT & Hardware' },
    { id: 'auto', label: 'Automation' },
    { id: 'web', label: 'Frontend' },
];
const TOPIC_LABEL = Object.fromEntries(TOPICS.map((t) => [t.id, t.label]));

const readMins = (text) => Math.max(1, Math.round(text.trim().split(/\s+/).length / 180));

// Split full text into short paragraphs (2 sentences each) for the reader view
const toParagraphs = (text) => {
    const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) || [text];
    const out = [];
    for (let i = 0; i < sentences.length; i += 2) {
        out.push(sentences.slice(i, i + 2).join('').trim());
    }
    return out;
};

const readLiked = (id) => {
    try {
        return localStorage.getItem(`blog_liked_${id}`) === 'true';
    } catch {
        return false;
    }
};

/* ------------------------------------------------------------- Like pill */

const LikeButton = ({ blogId, idPrefix, liked, counts, onToggle }) => (
    <div className="bl-like">
        <input
            className="bl-like-input"
            id={`${idPrefix}-heart-${blogId}`}
            type="checkbox"
            checked={liked}
            onChange={() => onToggle(blogId)}
        />
        <label className="bl-like-label" htmlFor={`${idPrefix}-heart-${blogId}`}>
            <FaHeart className="bl-like-icon" aria-hidden="true" />
            <span>{liked ? 'Liked' : 'Like'}</span>
        </label>
        <label className="bl-count bl-count-one" htmlFor={`${idPrefix}-heart-${blogId}`} aria-hidden="true">{counts.off}</label>
        <label className="bl-count bl-count-two" htmlFor={`${idPrefix}-heart-${blogId}`} aria-hidden="true">{counts.on}</label>
    </div>
);

const Cover = ({ post }) => (
    <img
        alt=""
        src={post.image}
        loading="lazy"
        decoding="async"
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
    />
);

const Reveal = ({ children, delay = 0, className = '', as = 'div', ...rest }) => {
    const reduce = useReducedMotion();
    const Tag = motion[as];
    return (
        <Tag
            {...rest}
            className={className}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
        >
            {children}
        </Tag>
    );
};

/* -------------------------------------------------------------- component */

const Blog = () => {
    const reduce = useReducedMotion();
    const [topic, setTopic] = useState('all');
    const [activeId, setActiveId] = useState(null);
    const [likesMap, setLikesMap] = useState({});
    const [initialLiked] = useState(() => Object.fromEntries(blogPosts.map((p) => [p.id, readLiked(p.id)])));
    const [liked, setLiked] = useState(initialLiked);

    const [reviewForm, setReviewForm] = useState({ name: '', email: '', content: '', botCheck: '' });
    const [reviewStatus, setReviewStatus] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // "Support my work": hidden entirely until a payment option is set in src/config.js
    const supportEnabled = isSupportEnabled();
    const [supportOpen, setSupportOpen] = useState(false);

    const closeRef = useRef(null);
    const scrollRef = useRef(null);
    const progRef = useRef(null);

    useEffect(() => {
        fetch(`${API}/likes`)
            .then((res) => res.json())
            .then((data) => setLikesMap(data))
            .catch((err) => console.error('Failed to fetch blog likes:', err));
    }, []);

    /* ---- likes (state lifted so grid + reader stay in sync) ---- */
    const countsFor = (p) => {
        const base = likesMap[p.id] !== undefined ? likesMap[p.id] : p.initialLikes;
        const il = initialLiked[p.id];
        return { off: il ? base - 1 : base, on: il ? base : base + 1 };
    };
    const currentLikes = (p) => (liked[p.id] ? countsFor(p).on : countsFor(p).off);

    const toggleLike = async (id) => {
        const next = !liked[id];
        setLiked((prev) => ({ ...prev, [id]: next }));
        try {
            localStorage.setItem(`blog_liked_${id}`, String(next));
        } catch (e) {
            console.error('Failed to save like state to localStorage:', e);
        }
        try {
            await fetch(`${API}/likes/${id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ liked: next }),
            });
        } catch (error) {
            console.error('Error updating like on server:', error);
        }
    };

    /* ---- reader: Esc to close, lock body scroll, focus, reset scroll ---- */
    const active = blogPosts.find((p) => p.id === activeId) || null;
    const activeIndex = active ? blogPosts.indexOf(active) : -1;
    const nextPost = active ? blogPosts[(activeIndex + 1) % blogPosts.length] : null;

    useEffect(() => {
        if (!activeId) return undefined;
        const onKey = (e) => {
            // If the support dialog is open on top, Esc should only close that one
            if (e.key === 'Escape' && !document.querySelector('.sp-overlay')) setActiveId(null);
        };
        document.addEventListener('keydown', onKey);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [activeId]);

    useEffect(() => {
        if (!activeId) return;
        if (scrollRef.current) scrollRef.current.scrollTo(0, 0);
        if (progRef.current) progRef.current.style.transform = 'scaleX(0)';
        if (closeRef.current) closeRef.current.focus();
    }, [activeId]);

    const onReaderScroll = (e) => {
        const el = e.currentTarget;
        const max = el.scrollHeight - el.clientHeight;
        const pct = max > 0 ? el.scrollTop / max : 0;
        if (progRef.current) progRef.current.style.transform = `scaleX(${pct})`;
    };

    /* ---- review form ---- */
    const handleReviewInputChange = (event) => {
        const { name, value } = event.target;
        setReviewForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleReviewSubmit = async (event) => {
        event.preventDefault();
        if (reviewForm.content.trim() === '') {
            setReviewStatus('Please enter a review before submitting.');
            return;
        }
        setIsSubmitting(true);
        try {
            const response = await fetch(API, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reviewForm),
            });
            if (response.ok) {
                setReviewStatus('');
                setIsSubmitted(true);
                setReviewForm({ name: '', email: '', content: '', botCheck: '' });
            } else {
                setReviewStatus('Failed to submit review. Please try again.');
            }
        } catch (error) {
            console.error('Error submitting review:', error);
            setReviewStatus('Server error. Please try again later.');
        } finally {
            setIsSubmitting(false);
            setTimeout(() => setReviewStatus(''), 4000);
        }
    };

    /* ---- derived ---- */
    const shown = topic === 'all' ? blogPosts : blogPosts.filter((p) => p.tag === topic);
    const featured = shown[0];
    const rest = shown.slice(1);
    const loved = [...blogPosts].sort((a, b) => currentLikes(b) - currentLikes(a));
    const today = new Date().toLocaleDateString('en-IN', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    });

    return (
        <div className="blog-page-wrapper bl">
            <Helmet>
                <title>Blog - Koushik Bhowmick | Engineering Insights</title>
                <meta name="description" content="Technical deep-dives, AI experiments, and software architecture insights by Koushik Bhowmick." />
            </Helmet>

            <div className="bl-shell">
                {/* ================= MASTHEAD ================= */}
                <header className="bl-mast">
                    <div className="bl-mast-bar">
                        <span>{today}</span>
                        <span>Engineering notes</span>
                        <span>{blogPosts.length} stories</span>
                    </div>
                    <h1 className="bl-mast-title">
                        Dreams, <em>Code &amp;</em> Coffee
                    </h1>
                    <p className="bl-mast-sub">
                        Technical deep-dives, hardware experiments and architectural insights across
                        Artificial Intelligence, Computer Vision and Full-Stack Engineering. By Koushik.
                    </p>
                </header>

                <nav className="bl-sections" aria-label="Filter stories by topic">
                    {TOPICS.map((t) => (
                        <button
                            key={t.id}
                            className={`bl-section-btn ${topic === t.id ? 'is-active' : ''}`}
                            aria-pressed={topic === t.id}
                            onClick={() => setTopic(t.id)}
                        >
                            {t.label}
                        </button>
                    ))}
                </nav>

                {/* ================= COVER STORY ================= */}
                {featured && (
                    <Reveal as="article" key={`cover-${featured.id}`} className="bl-cover">
                        <button
                            className="bl-cover-hit"
                            onClick={() => setActiveId(featured.id)}
                            aria-label={`Read cover story: ${featured.title}`}
                        />
                        <Cover post={featured} />
                        <div className="bl-cover-shade" aria-hidden="true" />
                        <div className="bl-cover-body">
                            <div className="bl-cover-meta">
                                <span className="bl-badge">{TOPIC_LABEL[featured.tag]}</span>
                                <span className="bl-dot" aria-hidden="true" />
                                <span><FaRegClock aria-hidden="true" /> {readMins(featured.fullText)} min read</span>
                                <span className="bl-dot" aria-hidden="true" />
                                <span><FaHeart aria-hidden="true" /> {currentLikes(featured)}</span>
                            </div>
                            <h2>{featured.title}</h2>
                            <p>{featured.summary}</p>
                            <span className="bl-cover-cta" aria-hidden="true">
                                Read story <FaArrowRight />
                            </span>
                        </div>
                    </Reveal>
                )}

                {/* ================= STORY LIST + SIDEBAR ================= */}
                <div className="bl-layout">
                    <section aria-label="Latest stories">
                        <div className="bl-rule-title">
                            <h3>{topic === 'all' ? 'More stories' : TOPIC_LABEL[topic]}</h3>
                            <span>{rest.length} {rest.length === 1 ? 'story' : 'stories'}</span>
                        </div>

                        {rest.length === 0 ? (
                            <div className="bl-item">
                                <div className="bl-item-body">
                                    <p>Featured story above covers this topic. Select &ldquo;All stories&rdquo; to browse every article.</p>
                                </div>
                            </div>
                        ) : (
                            rest.map((p) => (
                                <Reveal as="article" key={p.id} className="bl-item">
                                    <button
                                        className="bl-item-img"
                                        onClick={() => setActiveId(p.id)}
                                        aria-label={`Read ${p.title}`}
                                    >
                                        <Cover post={p} />
                                    </button>
                                    <div className="bl-item-body">
                                        <div className="bl-item-meta">
                                            <span className="bl-tag">{TOPIC_LABEL[p.tag]}</span>
                                            <span><FaRegClock aria-hidden="true" /> {readMins(p.fullText)} min read</span>
                                        </div>
                                        <h2>
                                            <button className="bl-item-title" onClick={() => setActiveId(p.id)}>
                                                {p.title}
                                            </button>
                                        </h2>
                                        <p>{p.summary}</p>
                                        <div className="bl-item-foot">
                                            <button className="bl-read-link" onClick={() => setActiveId(p.id)}>
                                                Read article <FaArrowRight aria-hidden="true" />
                                            </button>
                                            <LikeButton
                                                blogId={p.id}
                                                idPrefix="list"
                                                liked={!!liked[p.id]}
                                                counts={countsFor(p)}
                                                onToggle={toggleLike}
                                            />
                                        </div>
                                    </div>
                                </Reveal>
                            ))
                        )}
                    </section>

                    <aside className="bl-aside">
                        <div className="bl-aside-block">
                            <h4>The author</h4>
                            <div className="bl-author">
                                <span className="bl-mono-badge" aria-hidden="true">KB</span>
                                <div>
                                    <strong>Koushik Bhowmick</strong>
                                    <span>CSE (AI) student, Kolkata</span>
                                </div>
                            </div>
                            <p>
                                I write about the things I build: computer vision, IoT hardware, automation and
                                interactive frontends.
                            </p>
                            <Link to="/about" className="bl-read-link">More about me <FaArrowRight aria-hidden="true" /></Link>
                        </div>

                        {supportEnabled && (
                            <div className="bl-aside-block bl-support-block">
                                <h4>Support the blog</h4>
                                <p>
                                    Enjoy these write-ups? You can buy me a coffee. Any amount helps me
                                    keep building and writing.
                                </p>
                                <button type="button" className="bl-support-btn is-small" onClick={() => setSupportOpen(true)}>
                                    <FaMugHot aria-hidden="true" /> Buy me a coffee
                                </button>
                            </div>
                        )}

                        <div className="bl-aside-block">
                            <h4>Topics</h4>
                            <ul className="bl-topic-list">
                                {TOPICS.filter((t) => t.id !== 'all').map((t) => {
                                    const count = blogPosts.filter((p) => p.tag === t.id).length;
                                    return (
                                        <li key={t.id}>
                                            <button
                                                className={topic === t.id ? 'is-active' : ''}
                                                onClick={() => setTopic(topic === t.id ? 'all' : t.id)}
                                            >
                                                <span>{t.label}</span>
                                                <b>{count}</b>
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>

                        <div className="bl-aside-block">
                            <h4>Most loved</h4>
                            <ol className="bl-loved">
                                {loved.map((p, idx) => (
                                    <li key={p.id}>
                                        <span className="bl-loved-n">{String(idx + 1).padStart(2, '0')}</span>
                                        <button onClick={() => setActiveId(p.id)}>{p.title}</button>
                                        <span className="bl-loved-c">
                                            <FaHeart aria-hidden="true" /> {currentLikes(p)}
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </aside>
                </div>

                {/* ================= LETTERS / REVIEW ================= */}
                <Reveal as="section" className="bl-letters" aria-labelledby="letters-heading">
                    <div className="bl-letters-side">
                        <span className="bl-kicker">Reader mail</span>
                        <h2 id="letters-heading">Leave a review.</h2>
                        <p>
                            Share your thoughts, feedback or questions on any of the stories above.
                            Notes go straight to my inbox.
                        </p>
                        {supportEnabled && (
                            <div className="bl-letters-support">
                                <button type="button" className="bl-support-btn" onClick={() => setSupportOpen(true)}>
                                    <FaMugHot aria-hidden="true" /> Support my work
                                </button>
                            </div>
                        )}
                    </div>

                    <div>
                        {isSubmitted ? (
                            <div className="bl-thanks">
                                <span className="bl-thanks-ico" aria-hidden="true"><FaCheck /></span>
                                <div>
                                    <strong>Thanks for your review!</strong>
                                    <span>Your feedback has been submitted successfully.</span>
                                </div>
                            </div>
                        ) : (
                            <form className="bl-form" onSubmit={handleReviewSubmit}>
                                <input
                                    type="text"
                                    name="botCheck"
                                    style={{ display: 'none' }}
                                    value={reviewForm.botCheck}
                                    onChange={handleReviewInputChange}
                                    tabIndex="-1"
                                    autoComplete="off"
                                />
                                <div className="bl-form-row">
                                    <label className="bl-field">
                                        <span>Name (Optional)</span>
                                        <input
                                            type="text"
                                            name="name"
                                            value={reviewForm.name}
                                            onChange={handleReviewInputChange}
                                            placeholder="Your name"
                                            disabled={isSubmitting}
                                        />
                                    </label>
                                    <label className="bl-field">
                                        <span>Email (Optional)</span>
                                        <input
                                            type="email"
                                            name="email"
                                            value={reviewForm.email}
                                            onChange={handleReviewInputChange}
                                            placeholder="you@example.com"
                                            disabled={isSubmitting}
                                        />
                                    </label>
                                </div>
                                <label className="bl-field">
                                    <span>Review</span>
                                    <textarea
                                        name="content"
                                        rows="4"
                                        required
                                        value={reviewForm.content}
                                        onChange={handleReviewInputChange}
                                        placeholder="Tell me what you think of the blog..."
                                        disabled={isSubmitting}
                                    />
                                </label>
                                <div className="bl-form-foot">
                                    <button type="submit" className="bl-submit" disabled={isSubmitting}>
                                        {isSubmitting ? 'Submitting...' : <>Submit Review <FaArrowRight aria-hidden="true" /></>}
                                    </button>
                                    {reviewStatus && <span className="bl-status">{reviewStatus}</span>}
                                </div>
                            </form>
                        )}
                    </div>
                </Reveal>
            </div>

            {/* ================= FOOTER ================= */}
            <footer className="bl-footer">
                <span>&copy; {new Date().getFullYear()} Koushik Bhowmick. All rights reserved.</span>
                <div className="bl-socials">
                    <a href="https://github.com/devv-koushik" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                        <FaGithub />
                    </a>
                    <a href="https://www.linkedin.com/in/koushik-bhowmick-a832a5319/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                        <FaLinkedinIn />
                    </a>
                    <a href="https://www.instagram.com/koush__iik/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                        <FaInstagram />
                    </a>
                </div>
                <div className="bl-footer-links">
                    <Link to="/">Home</Link>
                    <Link to="/about">About</Link>
                    <Link to="/skills">Skills</Link>
                    <Link to="/contact">Contact</Link>
                </div>
            </footer>

            {/* ================= FULL-SCREEN READER ================= */}
            {createPortal(
                <AnimatePresence>
                    {active && (
                        <motion.div
                            className="bl-reader"
                            role="dialog"
                            aria-modal="true"
                            aria-label={active.title}
                            initial={reduce ? false : { opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
                            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        >
                            <div className="bl-reader-bar">
                                <button className="bl-reader-back" onClick={() => setActiveId(null)}>
                                    <FaArrowLeft aria-hidden="true" /> All stories
                                </button>
                                <button
                                    ref={closeRef}
                                    className="bl-reader-x"
                                    onClick={() => setActiveId(null)}
                                    aria-label="Close reader"
                                >
                                    <FaTimes />
                                </button>
                                <div className="bl-reader-progress" aria-hidden="true">
                                    <i ref={progRef} />
                                </div>
                            </div>

                            <div className="bl-reader-scroll" ref={scrollRef} onScroll={onReaderScroll} data-lenis-prevent>
                                <article className="bl-reader-article">
                                    <div className="bl-reader-meta">
                                        <span className="bl-tag">{TOPIC_LABEL[active.tag]}</span>
                                        <span><FaRegClock aria-hidden="true" /> {readMins(active.fullText)} min read</span>
                                    </div>
                                    <h2>{active.title}</h2>
                                    <p className="bl-reader-dek">{active.summary}</p>
                                    <figure className="bl-reader-fig">
                                        <Cover post={active} />
                                    </figure>
                                    <div className="bl-prose">
                                        {toParagraphs(active.fullText).map((para, idx) => (
                                            <p key={idx}>{para}</p>
                                        ))}
                                    </div>
                                    <div className="bl-reader-actions">
                                        <span>Enjoyed this story?</span>
                                        {supportEnabled && (
                                            <button
                                                type="button"
                                                className="bl-support-btn is-small"
                                                onClick={() => setSupportOpen(true)}
                                            >
                                                <FaMugHot aria-hidden="true" /> Support
                                            </button>
                                        )}
                                        <LikeButton
                                            blogId={active.id}
                                            idPrefix="reader"
                                            liked={!!liked[active.id]}
                                            counts={countsFor(active)}
                                            onToggle={toggleLike}
                                        />
                                    </div>
                                    {nextPost && (
                                        <button className="bl-next" onClick={() => setActiveId(nextPost.id)}>
                                            <span>Next story</span>
                                            <strong>{nextPost.title}</strong>
                                            <FaArrowRight aria-hidden="true" />
                                        </button>
                                    )}
                                </article>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>,
                document.body
            )}

            {supportEnabled && (
                <SupportModal isOpen={supportOpen} onClose={() => setSupportOpen(false)} />
            )}
        </div>
    );
};

export default Blog;
