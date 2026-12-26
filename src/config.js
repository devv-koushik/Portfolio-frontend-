// Central place for the backend URL, the "wake-up" helper and the "Support the blog" settings.
//
// Override per environment with REACT_APP_API_URL (e.g. in frontend/.env.local):
//   REACT_APP_API_URL=http://localhost:5000
export const API_BASE_URL = (
    process.env.REACT_APP_API_URL || 'https://portfolio-backend-mongo-g5n6.onrender.com'
).replace(/\/+$/, '');

// Aliases used by different components
export const API_BASE = API_BASE_URL;
export const API_CONTACTS = `${API_BASE_URL}/api/contacts`;
export const API_BLOGS = `${API_BASE_URL}/api/blogs`;

/**
 * "Support the blog" settings. Fill in AT LEAST ONE payment option below.
 * Leave a field as '' to hide that option. If everything is empty, the Support button is
 * hidden on the live site (so visitors never see a broken button).
 *
 * - upiId:         your UPI ID, e.g. 'yourname@oksbi' (GPay, PhonePe, Paytm and other UPI apps)
 * - payeeName:     the name shown inside the UPI app
 * - qrImage:       path to a QR image inside /public (export it from your UPI app: "My QR")
 * - externalUrl:   any hosted tip page: Buy Me a Coffee, Ko-fi, a Razorpay / PayPal payment link...
 * - externalLabel: text on that button
 * - amounts:       quick-pick amounts in rupees
 */
export const SUPPORT = {
    upiId: 'koushikbhowmick04@oksbi',
    payeeName: 'Koushik Bhowmick',
    qrImage: '/assets/upi-qr.png',
    externalUrl: '',
    externalLabel: 'Support on another platform',
    amounts: [49, 99, 199, 499],
};

/**
 * Fiverr link (shown in the Services section and in the Contact socials when `show` is true).
 * Your gigs are active now, so it is on. Turn it off again with `show: false` if you ever
 * pause ALL gigs. `profileUrl` is the PUBLIC profile address (fiverr.com/<username>), not the
 * seller-dashboard address (fiverr.com/sellers/<username>), which redirects visitors elsewhere.
 * Please open it once in a logged-out / incognito window to confirm it shows your profile.
 */
export const FIVERR = {
    show: true,
    profileUrl: 'https://www.fiverr.com/koushikbhowm170',
};

let warmed = false;

/**
 * Render's free tier puts the backend to sleep when idle, so the first request after a
 * quiet period can take 30-50 seconds. Pinging it once when the site opens wakes it up in
 * the background, so the contact form / likes feel instant by the time a visitor uses them.
 * Fire-and-forget: failures are ignored on purpose.
 */
export const warmUpBackend = () => {
    if (warmed || typeof window === 'undefined') return;
    warmed = true;
    try {
        fetch(`${API_BASE_URL}/health`, { method: 'GET', mode: 'cors', cache: 'no-store', keepalive: true })
            .catch(() => { });
    } catch (e) {
        /* ignore */
    }
};
