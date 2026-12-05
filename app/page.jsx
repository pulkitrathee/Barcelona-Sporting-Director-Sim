import { SiteHeader, SiteFooter } from '../components/SiteChrome';
import Simulator from '../components/game/Simulator';
import '../css/style.css';

export default function GamePage() {
  return (
    <div className="game-page">
      <SiteHeader page="game" />
      <main id="main">
        <Simulator />
      </main>
      <SiteFooter page="game" />
    </div>
  );
}
