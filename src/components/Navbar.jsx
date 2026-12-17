// frontend/src/components/Navbar.jsx

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from 'react';
import { motion, useAnimationControls, useScroll, useSpring } from 'framer-motion';
import {
    IoMenu, IoClose, IoSunny, IoMoon, IoArrowForward,
    IoHomeOutline, IoPersonOutline, IoFlashOutline, IoBookOutline,
    IoLogoGithub, IoLogoLinkedin, IoLogoInstagram,
} from 'react-icons/io5';
import { NavLink, useLocation } from 'react-router-dom';
import '../style/Navbar.css';

const navItems = [
    { path: '/', label: 'Home', icon: <IoHomeOutline /> },
    { path: '/about', label: 'About Me', icon: <IoPersonOutline /> },
    { path: '/skills', label: 'Skills', icon: <IoFlashOutline /> },
    { path: '/blogs', label: 'Blogs', icon: <IoBookOutline /> },
];

const Navbar = () => {
    const [scrolled, setScrolled] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(() => {
        return localStorage.getItem('theme') !== 'light';
    });
    const location = useLocation();

    // Synchronize theme with document attribute, storage, and custom events
    useEffect(() => {
        const currentTheme = isDarkMode ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        localStorage.setItem('theme', currentTheme);
        window.dispatchEvent(new CustomEvent('themeChange', { detail: { theme: currentTheme } }));
    }, [isDarkMode]);

    // Refs & animation controls for the rubber-stretch sliding capsule indicator
    const capsuleWrapperRef = useRef(null);
    const indicatorRef = useRef(null);
    const itemRefs = useRef({});
    const lastTargetRef = useRef(null);
    const prevPathRef = useRef(null);
    const controls = useAnimationControls();

    const measureActiveTarget = useCallback(() => {
        const activeItemEl = itemRefs.current[location.pathname];
        if (!activeItemEl) return null;
        return {
            left: activeItemEl.offsetLeft,
            top: activeItemEl.offsetTop,
            width: activeItemEl.offsetWidth,
            height: activeItemEl.offsetHeight,
        };
    }, [location.pathname]);

    const snapIndicatorToActive = useCallback(() => {
        const target = measureActiveTarget();
        if (!target) {
            controls.set({ opacity: 0 });
            lastTargetRef.current = null;
            return;
        }
        lastTargetRef.current = target;
        controls.set({
            x: target.left,
            y: target.top,
            width: target.width,
            height: target.height,
            scaleY: 1,
            opacity: 1,
        });
    }, [controls, measureActiveTarget]);

    // Rubber-stretch capsule transition on route change
    useLayoutEffect(() => {
        const target = measureActiveTarget();
        if (!target) {
            controls.start({ opacity: 0 }, { duration: 0.15 });
            lastTargetRef.current = null;
            prevPathRef.current = location.pathname;
            return;
        }

        const isInitialMount = prevPathRef.current === null;
        const pathChanged = prevPathRef.current !== location.pathname;

        if (isInitialMount || !pathChanged || !lastTargetRef.current) {
            snapIndicatorToActive();
            prevPathRef.current = location.pathname;
            return;
        }

        // Read live visual position so rapid clicks mid-animation stay seamless
        let fromLeft = lastTargetRef.current.left;
        let fromWidth = lastTargetRef.current.width;
        const indicatorEl = indicatorRef.current;
        const wrapperEl = capsuleWrapperRef.current;

        if (indicatorEl && wrapperEl) {
            const indicatorRect = indicatorEl.getBoundingClientRect();
            const wrapperRect = wrapperEl.getBoundingClientRect();
            if (indicatorRect.width > 0) {
                fromLeft = indicatorRect.left - wrapperRect.left - wrapperEl.clientLeft;
                fromWidth = indicatorRect.width;
            }
        }

        lastTargetRef.current = target;
        prevPathRef.current = location.pathname;

        const distance = Math.abs(target.left - fromLeft);
        if (distance < 2 || fromWidth <= 0) {
            controls.start(
                {
                    x: target.left,
                    y: target.top,
                    width: target.width,
                    height: target.height,
                    scaleY: 1,
                    opacity: 1,
                },
                { duration: 0.18, ease: 'easeOut' }
            );
            return;
        }

        const movingRight = target.left > fromLeft;
        const recoilWidth = Math.max(target.width * 0.92, target.width - 5);

        if (movingRight) {
            const stretchLeft = fromLeft + (target.left - fromLeft) * 0.16;
            const stretchWidth = target.left + target.width - stretchLeft;
            const recoilLeft = target.left + (target.width - recoilWidth);

            controls.start(
                {
                    x: [fromLeft, stretchLeft, recoilLeft, target.left],
                    width: [fromWidth, stretchWidth, recoilWidth, target.width],
                    scaleY: [1, 0.84, 1.06, 1],
                    y: target.top,
                    height: target.height,
                    opacity: 1,
                },
                {
                    duration: 0.42,
                    times: [0, 0.36, 0.72, 1],
                    ease: [
                        [0.25, 0.9, 0.35, 1],
                        [0.22, 1, 0.36, 1],
                        [0.34, 1.35, 0.64, 1],
                    ],
                }
            );
        } else {
            const stretchRight = fromLeft + fromWidth - (fromLeft - target.left) * 0.16;
            const stretchWidth = stretchRight - target.left;

            controls.start(
                {
                    x: [fromLeft, target.left, target.left, target.left],
                    width: [fromWidth, stretchWidth, recoilWidth, target.width],
                    scaleY: [1, 0.84, 1.06, 1],
                    y: target.top,
                    height: target.height,
                    opacity: 1,
                },
                {
                    duration: 0.42,
                    times: [0, 0.36, 0.72, 1],
                    ease: [
                        [0.25, 0.9, 0.35, 1],
                        [0.22, 1, 0.36, 1],
                        [0.34, 1.35, 0.64, 1],
                    ],
                }
            );
        }
    }, [location.pathname, controls, measureActiveTarget, snapIndicatorToActive]);

    // Keep indicator aligned on resize and after webfont load
    useEffect(() => {
        window.addEventListener('resize', snapIndicatorToActive);
        if (document.fonts?.ready) {
            document.fonts.ready.then(snapIndicatorToActive);
        }
        return () => {
            window.removeEventListener('resize', snapIndicatorToActive);
        };
    }, [snapIndicatorToActive]);

    // Smart navbar: hides while scrolling down, returns on scroll up (or near the top)
    const [hidden, setHidden] = useState(false);
    const lastYRef = useRef(0);
    const menuOpenRef = useRef(false);

    useEffect(() => {
        menuOpenRef.current = isMenuOpen;
    }, [isMenuOpen]);

    useEffect(() => {
        setHidden(false);
    }, [location.pathname]);

    useEffect(() => {
        const handleScroll = () => {
            const y = window.scrollY;
            const delta = y - lastYRef.current;

            const isScrolled = y > 20;
            setScrolled((prev) => (prev !== isScrolled ? isScrolled : prev));

            if (y < 120 || menuOpenRef.current) {
                setHidden(false);
            } else if (delta > 8) {
                setHidden(true);
            } else if (delta < -8) {
                setHidden(false);
            }
            lastYRef.current = y;
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    // Esc closes the mobile menu
    useEffect(() => {
        if (!isMenuOpen) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') setIsMenuOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [isMenuOpen]);

    // Page scroll progress (thin line along the bottom of the pill)
    const { scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

    // Cursor spotlight inside the pill
    const handleSpot = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
    };

    // Ghost capsule that follows the hovered / focused link
    const [hover, setHover] = useState(null);
    const hoverItem = (e) => {
        const el = e.currentTarget;
        setHover({ left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight });
    };
    const clearHover = () => setHover(null);

    const toggleMenu = () => {
        setIsMenuOpen((prev) => !prev);
    };

    const closeMenu = () => {
        if (isMenuOpen) {
            setIsMenuOpen(false);
        }
    };

    const handleThemeToggle = () => {
        setIsDarkMode((prev) => !prev);
    };

    return (
        <header className={`nav-outer-container ${scrolled ? 'scrolled' : ''} ${hidden && !isMenuOpen ? 'is-hidden' : ''}`}>
            <div className="nav-pill-bar" onMouseMove={handleSpot}>
                <span className="nav-spot" aria-hidden="true" />
                {/* Brand / Logo */}
                <NavLink to="/" className="nav-brand" onClick={closeMenu}>
                    <span className="logo-sign">&lt;</span>
                    <span className="brand-name">Koushik Bhowmick</span>
                    <span className="logo-sign">/&gt;</span>
                </NavLink>

                {/* Desktop Center Pill Links Container */}
                <nav className="nav-center-capsule" ref={capsuleWrapperRef} onMouseLeave={clearHover} aria-label="Primary">
                    {/* Ghost capsule that follows the cursor / keyboard focus */}
                    <motion.span
                        className="capsule-hover"
                        aria-hidden="true"
                        initial={{ opacity: 0, x: 0, y: 0, width: 0, height: 0 }}
                        animate={hover
                            ? { opacity: 1, x: hover.left, y: hover.top, width: hover.width, height: hover.height }
                            : { opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 34, opacity: { duration: 0.15 } }}
                    />
                    {/* The Sliding Rubber Capsule Pill */}
                    <motion.div
                        ref={indicatorRef}
                        className="capsule-sliding-indicator"
                        initial={{ opacity: 0, x: 0, y: 0, width: 0, height: 0, scaleY: 1 }}
                        animate={controls}
                    />

                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/'}
                            ref={(el) => (itemRefs.current[item.path] = el)}
                            className={({ isActive }) => `nav-capsule-item ${isActive ? 'active' : ''}`}
                            onClick={closeMenu}
                            onMouseEnter={hoverItem}
                            onFocus={hoverItem}
                            onBlur={clearHover}
                        >
                            <span className="nav-item-ico" aria-hidden="true">{item.icon}</span>
                            {item.label}
                        </NavLink>
                    ))}
                </nav>

                {/* Right Dark / Light Mode Switcher */}
                <div className="nav-right-cta">
                    <button
                        type="button"
                        className={`theme-switcher-pill ${isDarkMode ? 'dark' : 'light'}`}
                        onClick={handleThemeToggle}
                        title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        aria-label="Toggle theme mode"
                    >
                        <span className={`theme-pill-slider ${isDarkMode ? 'dark' : 'light'}`} />
                        <span className={`theme-pill-icon ${!isDarkMode ? 'active' : ''}`}>
                            <IoSunny size={15} />
                        </span>
                        <span className={`theme-pill-icon ${isDarkMode ? 'active' : ''}`}>
                            <IoMoon size={14} />
                        </span>
                    </button>
                </div>

                {/* Mobile Actions: Theme Switcher & Menu Toggle */}
                <div className="mobile-header-actions">
                    <button
                        type="button"
                        className={`theme-switcher-pill mobile-quick-toggle ${isDarkMode ? 'dark' : 'light'}`}
                        onClick={handleThemeToggle}
                        title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                        aria-label="Toggle theme mode"
                    >
                        <span className={`theme-pill-slider ${isDarkMode ? 'dark' : 'light'}`} />
                        <span className={`theme-pill-icon ${!isDarkMode ? 'active' : ''}`}>
                            <IoSunny size={14} />
                        </span>
                        <span className={`theme-pill-icon ${isDarkMode ? 'active' : ''}`}>
                            <IoMoon size={13} />
                        </span>
                    </button>

                    <button
                        type="button"
                        className="mobile-nav-toggle"
                        onClick={toggleMenu}
                        aria-label={isMenuOpen ? 'Close navigation' : 'Open navigation'}
                        aria-expanded={isMenuOpen}
                        aria-controls="mobile-nav-drawer"
                    >
                        {isMenuOpen ? <IoClose size={28} /> : <IoMenu size={28} />}
                    </button>
                </div>

                {/* Scroll progress line */}
                <motion.span className="nav-progress" style={{ scaleX: progress }} aria-hidden="true" />
            </div>

            {/* Backdrop (mobile menu): click to close */}
            <div
                className={`nav-backdrop ${isMenuOpen ? 'open' : ''}`}
                onClick={closeMenu}
                aria-hidden="true"
            />

            {/* Mobile Drawer / Dropdown */}
            <div id="mobile-nav-drawer" className={`mobile-nav-drawer ${isMenuOpen ? 'open' : ''}`}>
                <div className="mobile-nav-inner">
                    {navItems.map((item, i) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === '/'}
                            style={{ '--i': i }}
                            className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
                            onClick={closeMenu}
                        >
                            <span className="mobile-nav-ico" aria-hidden="true">{item.icon}</span>
                            <span className="mobile-nav-label">{item.label}</span>
                            <IoArrowForward className="mobile-nav-arrow" aria-hidden="true" />
                        </NavLink>
                    ))}
                    <div className="mobile-drawer-theme">
                        <span className="mobile-drawer-theme-label">Theme Mode</span>
                        <button
                            type="button"
                            className={`theme-switcher-pill ${isDarkMode ? 'dark' : 'light'}`}
                            onClick={handleThemeToggle}
                            aria-label="Toggle theme mode"
                        >
                            <span className={`theme-pill-slider ${isDarkMode ? 'dark' : 'light'}`} />
                            <span className={`theme-pill-icon ${!isDarkMode ? 'active' : ''}`}>
                                <IoSunny size={15} />
                            </span>
                            <span className={`theme-pill-icon ${isDarkMode ? 'active' : ''}`}>
                                <IoMoon size={14} />
                            </span>
                        </button>
                    </div>
                </div>

                <div className="mobile-drawer-extra">
                    <div className="mobile-socials">
                        <a href="https://github.com/devv-koushik" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><IoLogoGithub /></a>
                        <a href="https://www.linkedin.com/in/koushik-bhowmick-a832a5319/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><IoLogoLinkedin /></a>
                        <a href="https://www.instagram.com/koush__iik/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><IoLogoInstagram /></a>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Navbar;