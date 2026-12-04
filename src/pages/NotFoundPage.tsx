import { motion } from 'framer-motion';
import { ArrowLeft, Compass, Home } from 'lucide-react';
import { useI18n } from '../core/i18n';

interface Props {
  path: string;
  onNavigate: (path: string) => void;
}

export function NotFoundPage({ path, onNavigate }: Props) {
  const { locale } = useI18n();

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--vt-bg)',
        color: 'var(--vt-text)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        style={{
          maxWidth: 520,
          width: '100%',
          background: 'var(--vt-surface)',
          border: '1px solid var(--vt-border)',
          borderRadius: 20,
          padding: '40px 32px',
          textAlign: 'center',
          boxShadow: 'var(--vt-shadow)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [0, 10, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: 'var(--vt-accent-soft)',
            color: 'var(--vt-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Compass size={28} />
        </motion.div>

        <div
          style={{
            fontSize: 56,
            fontWeight: 900,
            letterSpacing: '-0.04em',
            lineHeight: 1,
            color: 'var(--vt-accent)',
          }}
        >
          404
        </div>

        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>
          {locale === 'vi' ? 'Không tìm thấy trang' : 'Page Not Found'}
        </h1>

        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--vt-text-muted)' }}>
          {locale === 'vi'
            ? `Đường dẫn "${path}" không tồn tại hoặc mô phỏng này chưa được tạo trong Vision Teller.`
            : `The route "${path}" does not exist or this visualization is not available in Vision Teller.`}
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate('/')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 16px',
              borderRadius: 10,
              border: 'none',
              background: 'var(--vt-accent)',
              color: 'var(--vt-accent-text)',
              fontWeight: 700,
              fontSize: 13.5,
              cursor: 'pointer',
            }}
          >
            <Home size={15} />
            {locale === 'vi' ? 'Về Trang chủ' : 'Back to Home'}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate('/studio')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '10px 16px',
              borderRadius: 10,
              border: '1px solid var(--vt-border-strong)',
              background: 'var(--vt-surface-2)',
              color: 'var(--vt-text)',
              fontWeight: 600,
              fontSize: 13.5,
              cursor: 'pointer',
            }}
          >
            <ArrowLeft size={15} />
            {locale === 'vi' ? 'Mở Studio' : 'Open Studio'}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
