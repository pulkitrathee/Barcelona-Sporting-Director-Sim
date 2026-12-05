import Link from 'next/link';

export function SiteHeader({ page }) {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header wrap">
        <Link href="/home" className="brand" aria-label="Blaugrana Simulator home">
          <img src="/crest.svg" width="38" height="38" alt="" />
          <span>
            Blaugrana<span className="brand-sub">The sporting director simulator</span>
          </span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          {page === 'home' ? (
            <>
              <a href="#how-it-works">The experience</a>
              <a href="#history">The legacy</a>
            </>
          ) : (
            <Link href="/home" className="back-link">
              ← Back to home
            </Link>
          )}
          {page !== 'login' && (
            <Link href="/login" className="sign-in">
              Sign in <span aria-hidden="true">↗</span>
            </Link>
          )}
        </nav>
      </header>
    </>
  );
}

export function SiteFooter({ page }) {
  return (
    <footer className="site-footer wrap">
      <div className="footer-top">
        <Link href="/home" className="footer-brand">
          The Blaugrana Simulator
          <span className="brand-stripes" aria-hidden="true" />
        </Link>
        {page === 'game' ? (
          <span className="club-motto" lang="ca">
            Més que un club.
          </span>
        ) : (
          <nav aria-label="Footer navigation">
            {page === 'login' && <Link href="/home">Home</Link>}
            <Link href="/">Play the game</Link>
            {page === 'home' && (
              <>
                <Link href="/login">Sign in</Link>
                <a href="#main">Back to top ↑</a>
              </>
            )}
          </nav>
        )}
      </div>
      <p>
        Unofficial fan project. Not affiliated with FC Barcelona. Player values and probabilities are
        approximate for gameplay only.
      </p>
    </footer>
  );
}
