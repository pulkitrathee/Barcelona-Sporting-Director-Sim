import { SiteHeader, SiteFooter } from '../../components/SiteChrome';
import DirectorForm from '../../components/DirectorForm';
import '../../css/login.css';

export const metadata = {
  title: 'Sign In — The Blaugrana Simulator',
  description: 'Sign in to your Blaugrana Simulator director profile and begin your next season.',
};

export default function LoginPage() {
  return (
    <div className="login-page">
      <SiteHeader page="login" />
      <main id="main" className="login-layout wrap">
        <section className="login-intro" aria-labelledby="login-title">
          <p className="eyebrow">
            <span className="season-dot" aria-hidden="true" /> The director’s office
          </p>
          <h1 id="login-title">
            Every great era
            <br />
            starts with <em>you.</em>
          </h1>
          <p className="login-description">
            Your vision. Your decisions. Your Barça.
            <br />
            Take your seat and write the next chapter.
          </p>
          <div className="director-note">
            <span className="brand-stripes" aria-hidden="true" />
            <div>
              <p lang="ca">Més que un club.</p>
              <span>FC Barcelona · Season 2026/27</span>
            </div>
          </div>
        </section>
        <DirectorForm />
      </main>
      <SiteFooter page="login" />
    </div>
  );
}
