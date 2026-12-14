import React, { useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Home from './components/home';
import DeveloperTerminal from './components/DeveloperTerminal';
import Lenis from '@studio-freight/lenis';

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
        };
    }, []);

    // Preload lazy route chunks in the background so tab switches don't stall on first visit
    useEffect(() => {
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
        <AnimatePresence mode="wait" onExitComplete={handleExitComplete}>
            <Routes location={location} key={location.pathname}>
                <Route path="/" element={<AnimatedPage><Home /></AnimatedPage>} />
                <Route path="/about" element={<AnimatedPage><About /></AnimatedPage>} />
                <Route path="/skills" element={<AnimatedPage><Skills /></AnimatedPage>} />
                <Route path="/contact" element={<Navigate to="/#contact" replace />} />
                <Route path="/blogs" element={<AnimatedPage><Blogs /></AnimatedPage>} />
            </Routes>
        </AnimatePresence>
    );
};


const App = () => {
    return (
        <Router>
            <Navbar />
            <RouteContainer />
            <DeveloperTerminal />
        </Router>
    );
};

export default App;
