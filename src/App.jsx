import React, { useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Analytics } from '@vercel/analytics/react';
import Navbar from './components/Navbar';
import Home from './components/home';
import DeveloperTerminal from './components/DeveloperTerminal';
import Lenis from '@studio-freight/lenis';
import { API_BASE_URL } from './config';

const loadAbout = () => import('./components/About');
const loadSkills = () => import('./components/skill');
const loadBlogs = () => import('./components/blog');

const About = lazy(loadAbout);
const Skills = lazy(loadSkills);
const Blogs = lazy(loadBlogs);

// Navigation order for directional slide animation
const routeOrder = {
    '/': 0,
    '/about': 1,
    '/skills': 2,
    '/contact': 3,
    '/blogs': 4,
};

// Tracks whether navigation is going forward (+1) or backward (-1)
let currentNavDirection = 1;

const animations = {
    initial: () => ({
        opacity: 0,
        x: currentNavDirection > 0 ? 32 : -32,
    }),
    animate: {
        opacity: 1,
        x: 0,
        transition: {
            duration: 0.24,
            ease: [0.22, 1, 0.36, 1],
        },
    },
    exit: () => ({
        opacity: 0,
        x: currentNavDirection > 0 ? -24 : 24,
        transition: {
            duration: 0.16,
            ease: [0.4, 0, 1, 1],
        },
    }),
};

const PageFallback = (
    <div
        className="loading-fallback"
        style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', color: 'inherit' }}
    >
        Loading...
    </div>
);

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error) {
        console.error('Route rendering error:', error);
    }

    componentDidUpdate(prevProps) {
        if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
            this.setState({ hasError: false });
        }
    }

    handleReload = () => {
        window.location.reload();
    };

    render() {
        if (this.state.hasError) {
            return (
                <section className="app-status-screen" role="alert">
                    <span className="app-status-code">Oops</span>
                    <h1>Something went wrong</h1>
                    <p>This page failed to load. Please reload or return to the home page.</p>
                    <div className="app-status-actions">
                        <button type="button" className="app-status-btn primary" onClick={this.handleReload}>
                            Reload Page
                        </button>
                        <Link to="/" className="app-status-btn secondary" onClick={() => this.setState({ hasError: false })}>
                            Back to Home
                        </Link>
                    </div>
                </section>
            );
        }

        return this.props.children;
    }
}

const NotFound = () => (
    <section className="app-status-screen">
        <Helmet>
            <title>404 - Page Not Found | Koushik Bhowmick</title>
        </Helmet>
        <span className="app-status-code">404</span>
        <h1>Page not found</h1>
        <p>The page you&rsquo;re looking for doesn&rsquo;t exist or has been moved.</p>
        <div className="app-status-actions">
            <Link to="/" className="app-status-btn primary">
                Back to Home
            </Link>
        </div>
    </section>
);

const AnimatedPage = ({ children }) => {
    return (
        <motion.div
            variants={animations}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ width: '100%' }}
        >
            <Suspense fallback={PageFallback}>
                {children}
            </Suspense>
        </motion.div>
    );
};

const RouteContainer = () => {
    const location = useLocation();
    const prevPathRef = useRef(location.pathname);
    const lenisRef = useRef(null);

    // Dynamically calculate navigation direction before animation runs:
    // Moving next: slides right-to-left (+1)
    // Moving previous: slides left-to-right (-1)
    if (location.pathname !== prevPathRef.current) {
        const prevIndex = routeOrder[prevPathRef.current] ?? 0;
        const currIndex = routeOrder[location.pathname] ?? 0;
        currentNavDirection = currIndex >= prevIndex ? 1 : -1;
        prevPathRef.current = location.pathname;
    }

    // Initialize a single Lenis instance and properly track/cancel its RAF loop
    useEffect(() => {
        const lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
        });
        lenisRef.current = lenis;
        window.__lenis = lenis;

        let rafId = 0;
        function raf(time) {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        }
        rafId = requestAnimationFrame(raf);

        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            lenisRef.current = null;
            if (window.__lenis === lenis) {
                delete window.__lenis;
            }
        };
    }, []);

    // Wake up Render free-tier backend on page load and preload lazy route chunks
    useEffect(() => {
        fetch(`${API_BASE_URL}/`).catch(() => {});
        const timer = setTimeout(() => {
            loadAbout();
            loadSkills();
            loadBlogs();
        }, 600);
        return () => clearTimeout(timer);
    }, []);

    // Recalculate Lenis scroll bounds after route settles
    useEffect(() => {
        const timer = setTimeout(() => {
            lenisRef.current?.resize();
        }, 260);
        return () => clearTimeout(timer);
    }, [location.pathname]);

    const handleExitComplete = useCallback(() => {
        if (lenisRef.current) {
            lenisRef.current.scrollTo(0, { immediate: true });
            lenisRef.current.resize();
        }
        window.scrollTo(0, 0);
    }, []);

    return (
        <ErrorBoundary resetKey={location.pathname}>
            <AnimatePresence mode="wait" onExitComplete={handleExitComplete}>
                <Routes location={location} key={location.pathname}>
                    <Route path="/" element={<AnimatedPage><Home /></AnimatedPage>} />
                    <Route path="/about" element={<AnimatedPage><About /></AnimatedPage>} />
                    <Route path="/skills" element={<AnimatedPage><Skills /></AnimatedPage>} />
                    <Route path="/contact" element={<Navigate to="/#contact" replace />} />
                    <Route path="/blogs" element={<AnimatedPage><Blogs /></AnimatedPage>} />
                    <Route path="*" element={<AnimatedPage><NotFound /></AnimatedPage>} />
                </Routes>
            </AnimatePresence>
        </ErrorBoundary>
    );
};


const App = () => {
    return (
        <Router>
            <Navbar />
            <RouteContainer />
            <DeveloperTerminal />
            <Analytics />
        </Router>
    );
};

export default App;
