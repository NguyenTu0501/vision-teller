import { motion } from 'framer-motion';
import { ArrowRight, Binary, Database, Eye, Languages, Moon, Play, Sparkles, Sun } from 'lucide-react';
import { DOMAIN_LABELS, useI18n } from '../core/i18n';
import { useTheme } from '../core/theme';
import { VISUALIZATION_REGISTRY } from '../visualizations/registry';

interface Props {
  onNavigate: (path: string) => void;
}

export function HomePage({ onNavigate }: Props) {
  const { locale, setLocale, t, ui } = useI18n();
  const { theme, toggleTheme } = useTheme();

  const algoCount = VISUALIZATION_REGISTRY.filter((m) => m.domain === 'algorithms').length;
  const dbCount = VISUALIZATION_REGISTRY.filter((m) => m.domain === 'database').length;
  const featured = VISUALIZATION_REGISTRY.slice(0, 6);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--vt-bg)', color: 'var(--vt-text)', position: 'relative', overflowX: 'hidden' }}>
      {/* Ambient Animated Background Glow */}
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'fixed',
          top: -140,
          right: -120,
          width: 460,
          height: 460,
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--vt-accent-soft) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Top Navbar */}
      <header
        style={{
          borderBottom: '1px solid var(--vt-border)',
          background: 'var(--vt-sidebar)',
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <motion.div
              whileHover={{ rotate: 8, scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #38bdf8, #2563eb)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
              }}
            >
              <Eye size={20} color="#ffffff" />
            </motion.div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.02em' }}>{t(ui.appTitle)}</div>
              <div style={{ fontSize: 11, color: 'var(--vt-text-muted)' }}>{t(ui.appSubtitle)}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={toggleTheme}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '7px 11px',
                borderRadius: 8,
                border: '1px solid var(--vt-border-strong)',
                background: 'var(--vt-surface-2)',
                color: 'var(--vt-text)',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {theme === 'dark' ? <Sun size={14} color="#fbbf24" /> : <Moon size={14} color="#2563eb" />}
              <span>{theme === 'dark' ? (locale === 'vi' ? 'Sáng' : 'Light') : (locale === 'vi' ? 'Tối' : 'Dark')}</span>
            </motion.button>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                background: 'var(--vt-surface-2)',
                borderRadius: 8,
                padding: 3,
                border: '1px solid var(--vt-border-strong)',
              }}
            >
              <Languages size={14} color="var(--vt-text-muted)" style={{ margin: '0 6px' }} />
              {(['vi', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLocale(lang)}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: 11.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: locale === lang ? 'var(--vt-accent)' : 'transparent',
                    color: locale === lang ? 'var(--vt-accent-text)' : 'var(--vt-text-muted)',
                    textTransform: 'uppercase',
                  }}
                >
                  {lang}
                </button>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onNavigate('/studio')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 9,
                border: 'none',
                background: 'var(--vt-primary)',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              <Play size={14} />
              {locale === 'vi' ? 'Vào Studio' : 'Open Studio'}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main style={{ position: 'relative', zIndex: 1, maxWidth: 1180, margin: '0 auto', padding: '48px 24px 64px', display: 'flex', flexDirection: 'column', gap: 48 }}>
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          style={{
            background: 'var(--vt-surface)',
            border: '1px solid var(--vt-border)',
            borderRadius: 20,
            padding: '40px 32px',
            boxShadow: 'var(--vt-shadow)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 18,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
              background: 'var(--vt-accent-soft)',
              color: 'var(--vt-accent)',
            }}
          >
            <Sparkles size={13} />
            {locale === 'vi'
              ? `${VISUALIZATION_REGISTRY.length} Mô phỏng Tương tác Trực quan`
              : `${VISUALIZATION_REGISTRY.length} Interactive Step-by-Step Visualizations`}
          </span>

          <h1 style={{ margin: 0, fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 850, letterSpacing: '-0.03em', lineHeight: 1.15 }}>
            {locale === 'vi'
              ? 'Hiểu sâu Cấu trúc dữ liệu, Thuật toán & SQL qua từng bước chuyển động'
              : 'Master Data Structures, Algorithms & SQL Through Step-by-Step Motion'}
          </h1>

          <p style={{ margin: 0, maxWidth: 740, fontSize: 16, lineHeight: 1.65, color: 'var(--vt-text-muted)' }}>
            {locale === 'vi'
              ? 'Vision Teller biến những khái niệm khô khan như sắp xếp, cây nhị phân, danh sách liên kết hay truy vấn SQL (SELECT, JOIN, GROUP BY, HAVING) thành các mô phỏng tương tác trực quan, hỗ trợ tự nhập dữ liệu, tua từng bước và song ngữ Anh – Việt.'
              : 'Vision Teller turns abstract Computer Science concepts—from sorting, binary trees, and linked lists to SQL execution (SELECT, JOIN, GROUP BY, HAVING)—into interactive, step-by-step browser animations with custom inputs and bilingual narration.'}
          </p>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 6 }}>
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('/studio')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 20px',
                borderRadius: 10,
                border: 'none',
                background: 'var(--vt-accent)',
                color: 'var(--vt-accent-text)',
                fontWeight: 700,
                fontSize: 14.5,
                cursor: 'pointer',
              }}
            >
              <span>{locale === 'vi' ? 'Bắt đầu khám phá' : 'Explore Visualizations'}</span>
              <ArrowRight size={16} />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onNavigate('/studio/binary-tree')}
              style={{
                padding: '12px 18px',
                borderRadius: 10,
                border: '1px solid var(--vt-border-strong)',
                background: 'var(--vt-surface-2)',
                color: 'var(--vt-text)',
                fontWeight: 600,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              {locale === 'vi' ? 'Thử Cây Nhị Phân (BST)' : 'Try Binary Search Tree'}
            </motion.button>
          </div>
        </motion.section>

        {/* Core Pillars */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18 }}>
          {[
            {
              icon: <Binary size={24} color="var(--vt-accent)" />,
              title: locale === 'vi' ? `Thuật toán & CTDL (${algoCount})` : `Algorithms & DSA (${algoCount})`,
              desc:
                locale === 'vi'
                  ? 'Array, Singly/Doubly/Circular Linked List, Binary Search Tree (BFT, DFT, BFS, DFS) và 5 thuật toán sắp xếp.'
                  : 'Array, Singly/Doubly/Circular Linked Lists, Binary Search Tree (BFT, DFT, BFS, DFS), and 5 sorting algorithms.',
            },
            {
              icon: <Database size={24} color="#10b981" />,
              title: locale === 'vi' ? `Cơ sở dữ liệu SQL (${dbCount})` : `SQL Databases (${dbCount})`,
              desc:
                locale === 'vi'
                  ? 'Tự nhập câu lệnh SELECT, INSERT, UPDATE, DELETE, JOIN (INNER/LEFT/RIGHT/FULL) và GROUP BY + HAVING.'
                  : 'Run custom SELECT, INSERT, UPDATE, DELETE, JOIN (INNER/LEFT/RIGHT/FULL), and GROUP BY + HAVING queries.',
            },
            {
              icon: <Play size={24} color="#a78bfa" />,
              title: locale === 'vi' ? 'Điều khiển từng bước' : 'Deterministic Playback',
              desc:
                locale === 'vi'
                  ? 'Tua tiến/lùi tức thì, đổi tốc độ 0.5x–2x, giải thích song ngữ từng bước và chuyển đổi giao diện Sáng/Tối.'
                  : 'Instant forward/backward stepping, 0.5x–2x playback speed, bilingual explanations, and Light/Dark themes.',
            },
          ].map((pillar, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 + idx * 0.08 }}
              whileHover={{ y: -3 }}
              style={{
                background: 'var(--vt-surface)',
                border: '1px solid var(--vt-border)',
                borderRadius: 16,
                padding: 22,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              {pillar.icon}
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{pillar.title}</h2>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: 'var(--vt-text-muted)' }}>
                {pillar.desc}
              </p>
            </motion.div>
          ))}
        </section>

        {/* Featured Modules */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
              {locale === 'vi' ? 'Mô phỏng nổi bật' : 'Featured Visualizations'}
            </h2>
            <button
              onClick={() => onNavigate('/studio')}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--vt-accent)',
                fontWeight: 700,
                fontSize: 13.5,
                cursor: 'pointer',
              }}
            >
              {locale === 'vi' ? 'Xem tất cả →' : 'View all →'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
            {featured.map((mod, idx) => (
              <motion.button
                key={mod.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.15 + idx * 0.05 }}
                whileHover={{ y: -4, borderColor: 'var(--vt-accent)' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onNavigate(`/studio/${mod.id}`)}
                style={{
                  textAlign: 'left',
                  padding: 18,
                  borderRadius: 14,
                  background: 'var(--vt-surface)',
                  border: '1px solid var(--vt-border)',
                  color: 'var(--vt-text)',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    alignSelf: 'flex-start',
                    padding: '3px 8px',
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 700,
                    background: 'var(--vt-accent-soft)',
                    color: 'var(--vt-accent)',
                  }}
                >
                  {t(DOMAIN_LABELS[mod.domain])}
                </span>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{t(mod.title)}</div>
                <div style={{ fontSize: 12.5, color: 'var(--vt-text-muted)', lineHeight: 1.5 }}>
                  {t(mod.description)}
                </div>
              </motion.button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
