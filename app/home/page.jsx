import Link from 'next/link';
import FormationPreview from '../../components/FormationPreview';
import { SiteHeader, SiteFooter } from '../../components/SiteChrome';

export default function HomePage() {
  return (
    <>
      <SiteHeader page="home" />
      <main id="main">
        <section className="hero wrap" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="season-dot" aria-hidden="true"></span> FC Barcelona · Season 2026/27
            </p>
            <h1 id="hero-title">
              Your club.
              <br />
              Your next <em>chapter.</em>
            </h1>
            <p className="hero-intro">Take the sporting director’s seat.</p>
            <p className="hero-description">
              One transfer window. A world of possibilities. Shape the squad, find your system, and write the
              next chapter of the Blaugrana.
            </p>
            <div className="hero-actions">
              <Link href="/" className="button button-primary">
                Start your season <span aria-hidden="true">↗</span>
              </Link>
              <a href="#how-it-works" className="text-link">
                Explore the experience <span aria-hidden="true">↓</span>
              </a>
            </div>
            <p className="hero-note">A fan-made game. A club like no other.</p>
          </div>

          <FormationPreview />
        </section>

        <div className="season-strip wrap" aria-label="Game overview">
          <p>
            <span className="strip-label">The role</span>Sporting director
          </p>
          <p>
            <span className="strip-label">The stage</span>La Liga · 2026/27
          </p>
          <p>
            <span className="strip-label">The ambition</span>Build your Barça
          </p>
          <span className="club-motto" lang="ca">
            Més que un club.
          </span>
        </div>

        <section
          id="how-it-works"
          className="experience wrap section-space"
          aria-labelledby="experience-title"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">01 / The experience</p>
              <h2 id="experience-title">
                Every decision
                <br />
                shapes the season.
              </h2>
            </div>
            <p>
              From the first negotiation to the final whistle, the direction of the club is in your hands.
            </p>
          </div>
          <div className="steps">
            <article className="step">
              <span className="step-number">01</span>
              <h3>Secure a sponsor</h3>
              <p>Make your pitch. Balance the value of a deal with the chance of closing it.</p>
            </article>
            <article className="step">
              <span className="step-number">02</span>
              <h3>Reshape the squad</h3>
              <p>Decide who stays and who goes. Turn player sales into your next opportunity.</p>
            </article>
            <article className="step">
              <span className="step-number">03</span>
              <h3>Develop your talent</h3>
              <p>Find loan moves for the next generation. Give tomorrow’s stars room to grow.</p>
            </article>
            <article className="step">
              <span className="step-number">04</span>
              <h3>Make your signings</h3>
              <p>Explore the transfer market. Find the right players for your vision and budget.</p>
            </article>
            <article className="step">
              <span className="step-number">05</span>
              <h3>Find your system</h3>
              <p>Choose a formation and pick your eleven. Great players need the right fit.</p>
            </article>
            <article className="step">
              <span className="step-number">06</span>
              <h3>Let the season unfold</h3>
              <p>Simulate La Liga and see where your decisions take you. The table tells the story.</p>
            </article>
          </div>
        </section>

        <section id="history" className="legacy section-space" aria-labelledby="history-title">
          <div className="wrap legacy-layout">
            <div className="legacy-intro">
              <p className="eyebrow">02 / The legacy</p>
              <h2 id="history-title">
                A history worth
                <br />
                building on.
              </h2>
              <p>
                A club shaped by bold ideas, extraordinary players, and a belief in its own way of playing.
              </p>
              <span className="legacy-mark" lang="ca">
                Més que un club.
              </span>
            </div>
            <div className="timeline">
              <article className="timeline-item">
                <span className="timeline-year">1899</span>
                <div>
                  <h3>A club is born</h3>
                  <p>Hans Gamper and eleven enthusiasts establish Foot-Ball Club Barcelona.</p>
                </div>
              </article>
              <article className="timeline-item">
                <span className="timeline-year">1922</span>
                <div>
                  <h3>A home at Les Corts</h3>
                  <p>A new ground for a growing club, followed by its first La Liga title in 1929.</p>
                </div>
              </article>
              <article className="timeline-item">
                <span className="timeline-year">1957</span>
                <div>
                  <h3>Welcome to Camp Nou</h3>
                  <p>A new stage for the next generation of Blaugrana history.</p>
                </div>
              </article>
              <article className="timeline-item">
                <span className="timeline-year">1973</span>
                <div>
                  <h3>The Cruyff influence</h3>
                  <p>Johan Cruyff arrives and helps shape an enduring football philosophy.</p>
                </div>
              </article>
              <article className="timeline-item">
                <span className="timeline-year">1988</span>
                <div>
                  <h3>The Dream Team</h3>
                  <p>
                    Cruyff returns as manager. Four successive league titles and a first European Cup follow.
                  </p>
                </div>
              </article>
              <article className="timeline-item">
                <span className="timeline-year">2004</span>
                <div>
                  <h3>A new kind of magic</h3>
                  <p>Lionel Messi makes his debut. An extraordinary chapter begins.</p>
                </div>
              </article>
              <article className="timeline-item">
                <span className="timeline-year">2021</span>
                <div>
                  <h3>The next generation</h3>
                  <p>A period of renewal puts the club’s future and its young talent in focus.</p>
                </div>
              </article>
              <article className="timeline-item timeline-present">
                <span className="timeline-year">2026</span>
                <div>
                  <h3>
                    Your chapter begins <span aria-hidden="true">↗</span>
                  </h3>
                  <p>
                    In the simulator, the sporting director’s seat is yours. What comes next is up to you.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="closing wrap" aria-labelledby="closing-title">
          <p className="eyebrow">The next move is yours</p>
          <h2 id="closing-title">Make it your Barça.</h2>
          <p>Your transfer window is open.</p>
          <Link href="/" className="button button-primary">
            Begin your tenure <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>

      <SiteFooter page="home" />
    </>
  );
}
