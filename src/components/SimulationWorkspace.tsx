import { CSSProperties, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { DOMAIN_LABELS, useI18n } from '../core/i18n';
import { BaseStep, VisualizationModule } from '../core/types';
import { useSimulationPlayer } from '../core/useSimulationPlayer';

interface Props<TParams, TStep extends BaseStep> {
  module: VisualizationModule<TParams, TStep>;
}

export function SimulationWorkspace<TParams, TStep extends BaseStep>({
  module,
}: Props<TParams, TStep>) {
  const { locale, t, ui } = useI18n();
  const [params, setParams] = useState<TParams>(module.defaultParams);

  const steps = useMemo(() => module.generateSteps(params), [module, params]);
  const player = useSimulationPlayer(steps.length);

  const currentStep = steps[player.currentIndex] || steps[0];
  const Renderer = module.Renderer;
  const Controls = module.Controls;

  const handleParamsChange = (next: TParams) => {
    player.reset();
    setParams(next);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Header */}
      <div
        style={{
          background: 'var(--vt-surface)',
          border: '1px solid var(--vt-border)',
          borderRadius: 16,
          padding: '18px 22px',
          boxShadow: 'var(--vt-shadow)',
        }}
      >
        <span
          style={{
            fontSize: 11.5,
            padding: '4px 10px',
            borderRadius: 999,
            background: 'var(--vt-accent-soft)',
            color: 'var(--vt-accent)',
            fontWeight: 700,
          }}
        >
          {t(DOMAIN_LABELS[module.domain])}
        </span>
        <h1 style={{ margin: '10px 0 6px', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--vt-text)' }}>
          {t(module.title)}
        </h1>
        <p style={{ margin: 0, color: 'var(--vt-text-muted)', lineHeight: 1.55, fontSize: 14.5 }}>
          {t(module.description)}
        </p>
      </div>

      {/* Custom Scenario / Input Controls */}
      {Controls && (
        <div
          style={{
            background: 'var(--vt-surface)',
            padding: '14px 18px',
            borderRadius: 14,
            border: '1px solid var(--vt-border)',
          }}
        >
          <Controls params={params} onChange={handleParamsChange} />
        </div>
      )}

      {/* Animation Stage */}
      <div
        style={{
          minHeight: 420,
          backgroundColor: 'var(--vt-stage)',
          backgroundImage: 'radial-gradient(var(--vt-stage-dot) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          borderRadius: 16,
          border: '1px solid var(--vt-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          overflow: 'hidden',
          boxShadow: 'var(--vt-shadow)',
        }}
      >
        {currentStep && <Renderer step={currentStep} />}
      </div>

      {/* Step Timeline Scrubber */}
      <div style={{ display: 'flex', gap: steps.length > 25 ? 2 : 6 }}>
        {steps.map((s, idx) => (
          <button
            key={s.stepIndex}
            onClick={() => {
              player.pause();
              player.setCurrentIndex(idx);
            }}
            title={`${t(ui.stepLabel)} ${idx + 1}: ${t(s.title)}`}
            style={{
              flex: 1,
              height: 7,
              borderRadius: 999,
              border: 'none',
              cursor: 'pointer',
              background:
                idx === player.currentIndex
                  ? 'var(--vt-accent)'
                  : idx < player.currentIndex
                    ? 'var(--vt-primary)'
                    : 'var(--vt-border-strong)',
              transition: 'background 0.2s',
            }}
          />
        ))}
      </div>

      {/* Bilingual Step Explanation Box */}
      <AnimatePresence mode="wait">
        {currentStep && (
          <motion.div
            key={currentStep.stepIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            style={{
              background: 'var(--vt-surface)',
              border: '1px solid var(--vt-border)',
              borderLeft: '4px solid var(--vt-accent)',
              padding: '14px 18px',
              borderRadius: 12,
            }}
          >
            <div style={{ fontSize: 13, color: 'var(--vt-accent)', fontWeight: 700, marginBottom: 4 }}>
              {t(ui.stepLabel)} {player.currentIndex + 1} / {steps.length}: {t(currentStep.title)}
            </div>
            <div style={{ fontSize: 14.5, lineHeight: 1.55, color: 'var(--vt-text)' }}>
              {t(currentStep.explanation)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Playback Controls */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          background: 'var(--vt-surface)',
          border: '1px solid var(--vt-border)',
          padding: '12px 18px',
          borderRadius: 14,
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={player.reset} style={btnStyle} title={t(ui.resetTitle)}>
            <RotateCcw size={17} />
          </button>
          <button onClick={player.stepBackward} style={btnStyle} title={t(ui.prevTitle)}>
            <SkipBack size={17} />
          </button>
          {player.isPlaying ? (
            <button onClick={player.pause} style={primaryBtnStyle}>
              <Pause size={17} /> {t(ui.pause)}
            </button>
          ) : (
            <button onClick={player.play} style={primaryBtnStyle}>
              <Play size={17} /> {t(ui.play)}
            </button>
          )}
          <button onClick={player.stepForward} style={btnStyle} title={t(ui.nextTitle)}>
            <SkipForward size={17} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            onClick={player.toggleSound}
            style={btnStyle}
            title={
              player.soundEnabled
                ? locale === 'vi' ? 'Tắt âm thanh hoàn thành' : 'Mute completion sound'
                : locale === 'vi' ? 'Bật âm thanh hoàn thành' : 'Enable completion sound'
            }
          >
            {player.soundEnabled ? <Volume2 size={16} color="var(--vt-accent)" /> : <VolumeX size={16} />}
          </button>

          <span style={{ fontSize: 13, color: 'var(--vt-text-muted)', fontWeight: 600 }}>{t(ui.speedLabel)}</span>
          {[
            { label: '0.5x', ms: 1800 },
            { label: '1x', ms: 1100 },
            { label: '2x', ms: 500 },
          ].map((opt) => (
            <button
              key={opt.label}
              onClick={() => player.setSpeedMs(opt.ms)}
              style={{
                ...btnStyle,
                background: player.speedMs === opt.ms ? 'var(--vt-accent)' : 'var(--vt-surface-2)',
                color: player.speedMs === opt.ms ? 'var(--vt-accent-text)' : 'var(--vt-text)',
                borderColor: player.speedMs === opt.ms ? 'var(--vt-accent)' : 'var(--vt-border-strong)',
                fontWeight: 700,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const btnStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '8px 12px',
  borderRadius: 9,
  border: '1px solid var(--vt-border-strong)',
  background: 'var(--vt-surface-2)',
  color: 'var(--vt-text)',
  cursor: 'pointer',
};

const primaryBtnStyle: CSSProperties = {
  ...btnStyle,
  background: 'var(--vt-primary)',
  borderColor: 'var(--vt-primary)',
  color: 'var(--vt-primary-text)',
  fontWeight: 600,
};
