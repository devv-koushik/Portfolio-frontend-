import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { FaTimes, FaMugHot, FaCopy, FaCheck, FaExternalLinkAlt, FaHeart } from 'react-icons/fa';
import { SUPPORT } from '../config';
import '../style/support.css';

const MIN_AMOUNT = 1;
const MAX_AMOUNT = 100000;

/** True when at least one payment option is configured in src/config.js */
export const isSupportEnabled = () => Boolean(SUPPORT.upiId || SUPPORT.externalUrl);

// UPI deep link: opens GPay / PhonePe / Paytm... with the payee and amount pre-filled
const buildUpiUrl = (amount) => {
    const parts = [
        `pa=${encodeURIComponent(SUPPORT.upiId)}`,
        `pn=${encodeURIComponent(SUPPORT.payeeName)}`,
        'cu=INR',
        `tn=${encodeURIComponent('Support the blog')}`,
    ];
    if (amount) parts.push(`am=${Number(amount).toFixed(2)}`);
    return `upi://pay?${parts.join('&')}`;
};

const SupportModal = ({ isOpen, onClose }) => {
    const reduce = useReducedMotion();
    const closeRef = useRef(null);
    const onCloseRef = useRef(onClose);
    useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

    const amounts = SUPPORT.amounts && SUPPORT.amounts.length ? SUPPORT.amounts : [49, 99, 199, 499];
    const [picked, setPicked] = useState(amounts[1] || amounts[0]);
    const [custom, setCustom] = useState('');
    const [copied, setCopied] = useState(false);
    const [clickedPay, setClickedPay] = useState(false);
    const [qrFailed, setQrFailed] = useState(false);

    // UPI deep links only work on phones; on desktop we show the QR code instead
    const [isTouch, setIsTouch] = useState(false);
    useEffect(() => {
        setIsTouch(!!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches));
    }, []);

    useEffect(() => {
        if (!isOpen) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') onCloseRef.current(); };
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', onKey);
        closeRef.current?.focus();
        return () => {
            document.body.style.overflow = prev;
            document.removeEventListener('keydown', onKey);
        };
    }, [isOpen]);

    // Reset the transient state each time it is opened
    useEffect(() => {
        if (isOpen) {
            setCopied(false);
            setClickedPay(false);
        }
    }, [isOpen]);

    // Custom amount wins over the chips; invalid custom input blocks the pay button
    const customNum = custom === '' ? null : Number(custom);
    const customInvalid =
        custom !== '' && (!Number.isInteger(customNum) || customNum < MIN_AMOUNT || customNum > MAX_AMOUNT);
    const amount = custom !== '' ? (customInvalid ? null : customNum) : picked;

    const copyUpi = async () => {
        try {
            await navigator.clipboard.writeText(SUPPORT.upiId);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (e) {
            console.error('Could not copy UPI ID:', e);
        }
    };

    return createPortal(
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    className="sp-overlay"
                    data-lenis-prevent
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                >
                    <motion.div
                        className="sp-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="sp-title"
                        initial={reduce ? false : { opacity: 0, y: 28, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button ref={closeRef} className="sp-close" onClick={onClose} aria-label="Close support dialog">
                            <FaTimes />
                        </button>

                        <div className="sp-head">
                            <span className="sp-ico" aria-hidden="true"><FaMugHot /></span>
                            <h2 id="sp-title">Support my work</h2>
                            <p>
                                If these stories helped you, you can buy me a coffee. Any amount is
                                appreciated, and there is zero obligation.
                            </p>
                        </div>

                        {SUPPORT.upiId && (
                            <>
                                <fieldset className="sp-amounts">
                                    <legend>Choose an amount (INR)</legend>
                                    <div className="sp-chips">
                                        {amounts.map((a) => (
                                            <button
                                                key={a}
                                                type="button"
                                                className={`sp-chip ${custom === '' && picked === a ? 'is-active' : ''}`}
                                                aria-pressed={custom === '' && picked === a}
                                                onClick={() => { setPicked(a); setCustom(''); }}
                                            >
                                                &#8377;{a}
                                            </button>
                                        ))}
                                    </div>
                                    <label className="sp-custom">
                                        <span>Or enter your own</span>
                                        <div className={`sp-custom-field ${customInvalid ? 'is-invalid' : ''}`}>
                                            <b aria-hidden="true">&#8377;</b>
                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="off"
                                                placeholder="e.g. 250"
                                                value={custom}
                                                onChange={(e) => setCustom(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                                                aria-invalid={customInvalid}
                                            />
                                        </div>
                                        {customInvalid && (
                                            <em role="alert">Enter a whole amount from &#8377;{MIN_AMOUNT} to &#8377;{MAX_AMOUNT.toLocaleString('en-IN')}.</em>
                                        )}
                                    </label>
                                </fieldset>

                                {isTouch ? (
                                    <a
                                        className={`sp-pay ${amount ? '' : 'is-disabled'}`}
                                        href={amount ? buildUpiUrl(amount) : undefined}
                                        aria-disabled={!amount}
                                        onClick={(e) => {
                                            if (!amount) { e.preventDefault(); return; }
                                            setClickedPay(true);
                                        }}
                                    >
                                        <FaHeart aria-hidden="true" />
                                        {amount ? `Pay \u20B9${amount} with UPI app` : 'Enter a valid amount'}
                                    </a>
                                ) : (
                                    <div className="sp-qr">
                                        {!qrFailed && SUPPORT.qrImage && (
                                            <img
                                                src={SUPPORT.qrImage}
                                                alt="UPI QR code"
                                                width="168"
                                                height="168"
                                                onError={() => setQrFailed(true)}
                                            />
                                        )}
                                        <p>
                                            Scan with any UPI app{amount ? ` and enter \u20B9${amount}` : ''}, or pay to the UPI ID below.
                                        </p>
                                    </div>
                                )}

                                <div className="sp-upi">
                                    <span>UPI ID</span>
                                    <code>{SUPPORT.upiId}</code>
                                    <button type="button" onClick={copyUpi} className={copied ? 'is-copied' : ''}>
                                        {copied ? <><FaCheck size={11} /> Copied</> : <><FaCopy size={11} /> Copy</>}
                                    </button>
                                </div>

                                {clickedPay && (
                                    <p className="sp-thanks" role="status">
                                        <FaHeart aria-hidden="true" /> Thank you so much! If your UPI app did not open,
                                        copy the UPI ID above and pay from any UPI app.
                                    </p>
                                )}
                            </>
                        )}

                        {SUPPORT.externalUrl && (
                            <a
                                className="sp-ext"
                                href={SUPPORT.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {SUPPORT.externalLabel || 'Support on another platform'} <FaExternalLinkAlt aria-hidden="true" size={12} />
                            </a>
                        )}

                        <p className="sp-note">
                            Payments go straight to my account through your own payment app. This site never sees or
                            stores any payment details. A like or a share helps just as much.
                        </p>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>,
        document.body
    );
};

export default SupportModal;
