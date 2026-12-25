import { useCallback, useEffect, useRef, useState } from 'react';

interface CastSessionLike {
  getCastDevice?: () => { friendlyName?: string } | undefined;
  endSession: (stopCasting: boolean) => void;
}

interface CastContextLike {
  setOptions: (options: { receiverApplicationId: string; autoJoinPolicy: string }) => void;
  requestSession: () => Promise<void>;
  endCurrentSession: (stopCasting: boolean) => void;
  getCurrentSession: () => CastSessionLike | null;
  getCastState: () => string;
  addEventListener: (eventType: string, handler: (event: { castState?: string }) => void) => void;
  removeEventListener: (eventType: string, handler: (event: { castState?: string }) => void) => void;
}

interface CastGlobalWindow extends Window {
  __onGCastApiAvailable?: (isAvailable: boolean) => void;
  cast?: {
    framework?: {
      CastContext: { getInstance: () => CastContextLike };
      CastContextEventType: { CAST_STATE_CHANGED: string };
      CastState: { CONNECTED: string; CONNECTING: string; NOT_CONNECTED: string; NO_DEVICES_AVAILABLE: string };
    };
  };
  chrome?: {
    cast?: {
      AutoJoinPolicy: { ORIGIN_SCOPED: string };
      media: { DEFAULT_MEDIA_RECEIVER_APP_ID: string };
    };
  };
  PresentationRequest?: new (urls: string[]) => {
    start: () => Promise<PresentationConnectionLike>;
  };
}

interface PresentationConnectionLike {
  state: string;
  terminate: () => void;
  addEventListener: (type: string, listener: () => void) => void;
}

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

function getIsFullscreen(): boolean {
  const doc = document as FullscreenDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? getIsFullscreen() : false,
  );
  const [isSupported] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    const el = document.documentElement as FullscreenElement;
    return Boolean(el.requestFullscreen || el.webkitRequestFullscreen);
  });

  useEffect(() => {
    const sync = () => setIsFullscreen(getIsFullscreen());
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const doc = document as FullscreenDocument;
    const el = document.documentElement as FullscreenElement;
    try {
      if (getIsFullscreen()) {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } else {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
        }
      }
    } catch {
      // Ignorar si el navegador bloquea pantalla completa sin gesto o en iOS Safari
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'f') return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      event.preventDefault();
      void toggleFullscreen();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleFullscreen]);

  return { isFullscreen, isSupported, toggleFullscreen };
}

export type CastStatus = 'idle' | 'connecting' | 'connected';

export function useGoogleCast() {
  const [castAvailable, setCastAvailable] = useState(false);
  const [status, setStatus] = useState<CastStatus>('idle');
  const [deviceName, setDeviceName] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  const presentationConnRef = useRef<PresentationConnectionLike | null>(null);
  const customAppId = (import.meta.env.VITE_CAST_APP_ID as string | undefined)?.trim() || '';

  useEffect(() => {
    const win = window as CastGlobalWindow;

    const initCastFramework = () => {
      const framework = win.cast?.framework;
      const chromeCast = win.chrome?.cast;
      if (!framework || !chromeCast) return;

      const context = framework.CastContext.getInstance();
      context.setOptions({
        receiverApplicationId: customAppId || chromeCast.media.DEFAULT_MEDIA_RECEIVER_APP_ID,
        autoJoinPolicy: chromeCast.AutoJoinPolicy.ORIGIN_SCOPED,
      });

      const syncState = (castState?: string) => {
        const current = castState ?? context.getCastState();
        if (current === framework.CastState.CONNECTED) {
          setStatus('connected');
          const session = context.getCurrentSession();
          setDeviceName(session?.getCastDevice?.()?.friendlyName ?? 'TV');
        } else if (current === framework.CastState.CONNECTING) {
          setStatus('connecting');
        } else {
          setStatus('idle');
          setDeviceName(null);
        }
        setCastAvailable(current !== framework.CastState.NO_DEVICES_AVAILABLE);
      };

      syncState();
      const handler = (event: { castState?: string }) => syncState(event.castState);
      context.addEventListener(framework.CastContextEventType.CAST_STATE_CHANGED, handler);
      return () => {
        context.removeEventListener(framework.CastContextEventType.CAST_STATE_CHANGED, handler);
      };
    };

    let cleanup: (() => void) | undefined;
    if (win.cast?.framework && win.chrome?.cast) {
      cleanup = initCastFramework();
    } else {
      const prevCallback = win.__onGCastApiAvailable;
      win.__onGCastApiAvailable = (isAvailable: boolean) => {
        prevCallback?.(isAvailable);
        if (isAvailable) {
          cleanup = initCastFramework();
        }
      };
    }

    return () => {
      cleanup?.();
    };
  }, [customAppId]);

  const disconnectCast = useCallback(() => {
    const win = window as CastGlobalWindow;
    if (presentationConnRef.current) {
      try {
        presentationConnRef.current.terminate();
      } catch {
        // Ignorar si ya fue cerrada
      }
      presentationConnRef.current = null;
      setStatus('idle');
      setDeviceName(null);
      return;
    }

    const framework = win.cast?.framework;
    if (framework) {
      try {
        framework.CastContext.getInstance().endCurrentSession(true);
      } catch {
        // Ignorar si no había sesión
      }
    }
    setStatus('idle');
    setDeviceName(null);
  }, []);

  const startCast = useCallback(async () => {
    const win = window as CastGlobalWindow;
    const tvUrl = `${window.location.origin}/host`;

    if (status === 'connected') {
      disconnectCast();
      return;
    }

    // 1. Si hay un Custom Receiver App ID configurado, usar Google Cast SDK directo
    if (customAppId && win.cast?.framework && castAvailable) {
      try {
        setStatus('connecting');
        await win.cast.framework.CastContext.getInstance().requestSession();
        return;
      } catch {
        setStatus('idle');
        setHelpOpen(true);
        return;
      }
    }

    // 2. Presentation API: permite abrir la vista web /host en Chromecast o pantallas compatibles
    if (typeof win.PresentationRequest === 'function') {
      try {
        setStatus('connecting');
        const request = new win.PresentationRequest([tvUrl]);
        const connection = await request.start();
        presentationConnRef.current = connection;
        setStatus('connected');
        setDeviceName('TV');
        connection.addEventListener('close', () => {
          presentationConnRef.current = null;
          setStatus('idle');
          setDeviceName(null);
        });
        connection.addEventListener('terminate', () => {
          presentationConnRef.current = null;
          setStatus('idle');
          setDeviceName(null);
        });
        return;
      } catch {
        setStatus('idle');
        setHelpOpen(true);
        return;
      }
    }

    // 3. Google Cast SDK disponible como respaldo si no hay PresentationRequest
    if (win.cast?.framework && castAvailable) {
      try {
        setStatus('connecting');
        await win.cast.framework.CastContext.getInstance().requestSession();
        return;
      } catch {
        setStatus('idle');
      }
    }

    // 4. Fallback instantáneo con instrucciones de transmitir pestaña / copiar enlace
    setHelpOpen(true);
  }, [castAvailable, customAppId, disconnectCast, status]);

  return {
    castAvailable,
    status,
    deviceName,
    helpOpen,
    setHelpOpen,
    startCast,
    disconnectCast,
  };
}
