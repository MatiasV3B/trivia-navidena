import { useEffect } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { MotionConfig } from 'motion/react';
import { christmasEditorialTheme } from './styles/astryxTheme';
import { preloadAllPersonPhotos } from './lib/personPhotos';
import { Snowfall } from './components/Snowfall';
import { PlayerView } from './views/PlayerView';
import { HostView } from './views/HostView';

export function App() {
  const path = window.location.pathname.toLowerCase();
  const isHost = path === '/host' || path.startsWith('/host/');

  useEffect(() => {
    preloadAllPersonPhotos();
  }, []);

  return (
    <Theme theme={christmasEditorialTheme} mode="dark">
      <MotionConfig reducedMotion="user">
        <Snowfall />
        {isHost ? <HostView /> : <PlayerView />}
      </MotionConfig>
    </Theme>
  );
}
