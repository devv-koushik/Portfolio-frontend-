import React, { useEffect, useRef } from 'react';
import { FaTimes, FaDownload, FaExternalLinkAlt } from 'react-icons/fa';
import '../style/ResumeModal.css';

const ResumeModal = ({ isOpen, onClose }) => {
    const modalRef = useRef(null);
    const closeBtnRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;

        const prevOverflow = document.body.style.overflow;
        const prevFocused = document.activeElement;
        document.body.style.overflow = 'hidden';
        window.__lenis?.stop?.();
        closeBtnRef.current?.focus();

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
                return;
            }
            if (e.key === 'Tab' && modalRef.current) {
                const focusables = modalRef.current.querySelectorAll(
                    'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
                );
                if (focusables.length === 0) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.__lenis?.start?.();
            window.removeEventListener('keydown', handleKeyDown);
            if (prevFocused && typeof prevFocused.focus === 'function') {
                prevFocused.focus();
            }
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="resume-modal-overlay"
            onClick={onClose}
            data-lenis-prevent
        >
            <div
                ref={modalRef}
                className="resume-modal-content"
                role="dialog"
                aria-modal="true"
                aria-labelledby="resume-modal-title"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="resume-modal-header">
                    <div className="resume-header-title">
                        <span className="dot red" aria-hidden="true"></span>
                        <span className="dot yellow" aria-hidden="true"></span>
                        <span className="dot green" aria-hidden="true"></span>
                        <h3 id="resume-modal-title">Koushik_Bhowmick_CV.pdf</h3>
                    </div>
                    <div className="resume-modal-actions">
                        <a
                            href="/assets/My_CV.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="resume-action-btn secondary"
                            title="Open in new tab"
                        >
                            <FaExternalLinkAlt aria-hidden="true" /> <span>New Tab</span>
                        </a>
                        <a
                            href="/assets/My_CV.pdf"
                            download="Koushik_Bhowmick_CV.pdf"
                            className="resume-action-btn primary"
                            title="Download CV"
                        >
                            <FaDownload aria-hidden="true" /> <span>Download</span>
                        </a>
                        <button
                            ref={closeBtnRef}
                            type="button"
                            className="resume-close-btn"
                            onClick={onClose}
                            title="Close Preview"
                            aria-label="Close resume preview"
                        >
                            <FaTimes aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <div className="resume-modal-body" data-lenis-prevent>
                    <iframe
                        src="/assets/My_CV.pdf#toolbar=1&navpanes=0"
                        title="Koushik Bhowmick Resume Preview"
                        className="resume-iframe"
                    />
                </div>
            </div>
        </div>
    );
};

export default ResumeModal;
