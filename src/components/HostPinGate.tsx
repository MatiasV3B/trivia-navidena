import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Button } from '@astryxdesign/core/Button';
import { Banner } from '@astryxdesign/core/Banner';
import { ArrowLeft, TreePine } from 'lucide-react';
import { verifyHostPin } from '../lib/supabase';

interface HostPinGateProps {
  onUnlocked: (pin: string) => void;
}

export function HostPinGate({ onUnlocked }: HostPinGateProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) return;
    setChecking(true);
    setError(null);
    const ok = await verifyHostPin(pin.trim());
    setChecking(false);
    if (ok) {
      onUnlocked(pin.trim());
    } else {
      setError('PIN incorrecto. Intenta de nuevo.');
    }
  };

  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        position: 'relative',
        zIndex: 1,
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', bounce: 0.14, duration: 0.48 }}
        className="glass-card"
        style={{ width: '100%', maxWidth: 420, padding: 30 }}
      >
        <Card variant="transparent" padding={0}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <span className="icon-badge">
                <TreePine size={28} strokeWidth={2.2} />
              </span>
              <Heading level={2} justify="center" className="display-title">
                Modo TV / Presentador
              </Heading>
              <Text color="secondary" size="sm" as="p" justify="center">
                Ingresa el PIN de anfitrión para controlar la Trivia Navideña.
              </Text>
            </div>

            {error && <Banner status="error" title={error} collapsible={false} />}

            <TextInput
              label="PIN de Presentador"
              type="password"
              inputMode="numeric"
              placeholder="Ej. 2412"
              value={pin}
              onChange={setPin}
              hasAutoFocus
              isRequired
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              label={checking ? 'Verificando...' : 'Entrar como Host'}
              isLoading={checking}
              width="100%"
            />

            <a
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                color: 'rgba(255, 255, 255, 0.82)',
                fontSize: '0.88rem',
                fontWeight: 500,
                textDecoration: 'none',
              }}
            >
              <ArrowLeft size={15} />
              Volver a vista de Jugador
            </a>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
