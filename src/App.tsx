import { Theme } from '@astryxdesign/core/theme';
import { MotionConfig } from 'motion/react';
import { christmasEditorialTheme } from './styles/astryxTheme';
import { Snowfall } from './components/Snowfall';
import { PlayerView } from './views/PlayerView';
import { HostView } from './views/HostView';

export function App() {
  const path = window.location.pathname.toLowerCase();
  const isHost = path === '/host' || path.startsWith('/host/');

  return (
    <Theme theme={christmasEditorialTheme} mode="light">
      <MotionConfig reducedMotion="user">
        <Snowfall />
        {isHost ? <HostView /> : <PlayerView />}
      </MotionConfig>
    </Theme>
  );
}
