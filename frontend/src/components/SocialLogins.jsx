import { useToast } from "@/context/ToastContext.jsx";
import { KEYS, LS, encodePassword } from "@/lib/storage.js";

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.3-.1-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.6 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2c-.4.4 6.6-4.8 6.6-14.8 0-1.3-.1-2.3-.4-3.5z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#0A66C2" d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95v5.66H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.61 0 4.28 2.38 4.28 5.47v6.27zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0z" />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#1877F2" d="M24 12c0-6.63-5.37-12-12-12S0 5.37 0 12c0 5.99 4.39 10.95 10.13 11.85V15.47H7.08V12h3.05V9.36c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.23 2.69.23v2.96h-1.51c-1.49 0-1.96.93-1.96 1.87V12h3.33l-.53 3.47h-2.8v8.38C19.61 22.95 24 17.99 24 12z" />
  </svg>
);

const PROVIDERS = [
  { id: "google", label: "Google", Icon: GoogleIcon, domain: "gmail.com" },
  { id: "linkedin", label: "LinkedIn", Icon: LinkedInIcon, domain: "linkedin.com" },
  { id: "facebook", label: "Facebook", Icon: FacebookIcon, domain: "facebook.com" },
];

export default function SocialLogins() {
  const toast = useToast();

  const handleSocial = (provider) => {
    // Simulated social login (no real OAuth backend)
    const email = `demo.${provider.id}@${provider.domain}`;
    const name = `${provider.label} User`;
    const users = LS.get(KEYS.users, []);
    let existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!existing) {
      existing = {
        name,
        email,
        password: encodePassword(`${provider.id}-oauth-mock`),
        provider: provider.id,
        createdAt: new Date().toISOString(),
      };
      LS.set(KEYS.users, [...users, existing]);
    }
    LS.set(KEYS.current, existing);
    toast?.push?.("success", `Signed in with ${provider.label}`);
    setTimeout(() => {
      window.location.href = "/dashboard";
    }, 250);
  };

  return (
    <>
      <div className="divider-text">Or continue with</div>
      <div className="social-grid">
        {PROVIDERS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`social-btn ${p.id}`}
            onClick={() => handleSocial(p)}
            aria-label={`Continue with ${p.label}`}
          >
            <p.Icon />
            <span className="label-text">{p.label}</span>
          </button>
        ))}
      </div>
      <div className="legal-text">
        By continuing, you agree to our <a href="#">Terms</a> and{" "}
        <a href="#">Privacy Policy</a>.
      </div>
    </>
  );
}
