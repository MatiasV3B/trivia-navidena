import { useState } from 'react';
import { Cast, Check, Copy, Maximize2, Minimize2, Tv, X } from 'lucide-react';
import { useFullscreen, useGoogleCast } from '../../lib/useCastAndFullscreen';

export function HostTvToolbar() {
  const { isFullscreen, isSupported, toggleFullscreen } = useFullscreen();
  const { status, deviceName, helpOpen, setHelpOpen, startCast } = useGoogleCast();
  const [copied, setCopied] = useState(false);

  const tvUrl = `${window.location.origin}/host`;

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(tvUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignorar si clipboard no está permitido
    }
  };

  return (
    <>
      <div
        className="glass-bar tv-toolbar"
        role="toolbar"
        aria-label="Controles de TV y pantalla completa"
      >
        <button
          type="button"
          className={`tv-toolbar-btn ${status === 'connected' ? 'is-active' : ''}`}
          onClick={() => void startCast()}
          title={
            status === 'connected'
              ? `Conectado a ${deviceName ?? 'TV'} (clic para desconectar)`
              : 'Enviar a la TV (Google Cast)'
          }
          aria-label={
            status === 'connected'
              ? `Desconectar de ${deviceName ?? 'TV'}`
              : 'Enviar a la televisión con Google Cast'
          }
        >
          <Cast size={17} strokeWidth={2.2} />
          <span className="tv-toolbar-label">
            {status === 'connected'
              ? deviceName ?? 'En TV'
              : status === 'connecting'
                ? 'Conectando...'
                : 'Enviar a TV'}
          </span>
        </button>

        {isSupported && (
          <button
            type="button"
            className={`tv-toolbar-btn ${isFullscreen ? 'is-active' : ''}`}
            onClick={() => void toggleFullscreen()}
            title={isFullscreen ? 'Salir de pantalla completa (F)' : 'Pantalla completa (F)'}
            aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Activar pantalla completa'}
          >
            {isFullscreen ? <Minimize2 size={17} strokeWidth={2.2} /> : <Maximize2 size={17} strokeWidth={2.2} />}
            <span className="tv-toolbar-label">{isFullscreen ? 'Salir' : 'Pantalla completa'}</span>
          </button>
        )}
      </div>

      {helpOpen && (
        <div
          className="tv-cast-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cast-help-title"
          onClick={() => setHelpOpen(false)}
        >
          <div className="glass-card tv-cast-modal" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="icon-badge" style={{ width: 40, height: 40, borderRadius: 12 }}>
                  <Tv size={20} />
                </span>
                <h2 id="cast-help-title" style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>
                  Enviar a la televisión
                </h2>
              </div>
              <button
                type="button"
                className="tv-cast-close"
                aria-label="Cerrar"
                onClick={() => setHelpOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="tv-cast-steps">
              <div className="tv-cast-step">
                <strong>Google Cast (Chrome / Edge):</strong> toca el menú <strong>⋮</strong> arriba a la derecha →{' '}
                <strong>Transmitir, guardar y compartir</strong> → <strong>Transmitir…</strong> y elige tu TV
                (opción <em>Transmitir pestaña</em>).
              </div>
              <div className="tv-cast-step">
                <strong>Safari / Mac / iPhone:</strong> usa <strong>Duplicar pantalla (AirPlay)</strong> desde el
                Centro de control hacia tu Apple TV o Smart TV.
              </div>
              <div className="tv-cast-step">
                <strong>Navegador del Smart TV:</strong> copia este enlace y ábrelo directo en la TV:
              </div>
            </div>

            <div className="tv-cast-url-row">
              <code className="tv-cast-url">{tvUrl}</code>
              <button type="button" className="tv-toolbar-btn is-active" onClick={() => void handleCopyUrl()}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>

            {isSupported && (
              <button
                type="button"
                className="tv-cast-full-btn"
                onClick={() => {
                  setHelpOpen(false);
                  void toggleFullscreen();
                }}
              >
                {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
                <span>{isFullscreen ? 'Salir de pantalla completa' : 'Activar pantalla completa ahora'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
