import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Home, Languages, Moon, PanelLeftClose, PanelLeftOpen, Search, Sun } from 'lucide-react';
import { SimulationWorkspace } from './components/SimulationWorkspace';
import { DOMAIN_LABELS, I18nProvider, useI18n } from './core/i18n';
import { ThemeProvider, useTheme } from './core/theme';
import { VisualizationDomain } from './core/types';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { VISUALIZATION_REGISTRY } from './visualizations/registry';

interface StudioProps {
  selectedId: string;
  onNavigate: (path: string) => void;
}

function StudioLayout({ selectedId, onNavigate }: StudioProps) {
  const { locale, setLocale, t, ui } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [selectedDomain, setSelectedDomain] = useState<VisualizationDomain | 'all'>('all');
  const [query, setQuery] = useState('');
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 900 : false
  );
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 899px)');
    const onChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      setSidebarOpen(!e.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const filteredModules = useMemo(() => {
    return VISUALIZATION_REGISTRY.filter((mod) => {
      const matchesDomain = selectedDomain === 'all' || mod.domain === selectedDomain;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        mod.title.en.toLowerCase().includes(q) ||
        mod.title.vi.toLowerCase().includes(q) ||
        mod.description.en.toLowerCase().includes(q) ||
        mod.description.vi.toLowerCase().includes(q);
      return matchesDomain && matchesQuery;
    });
  }, [selectedDomain, query]);

  const activeModule =
    filteredModules.find((m) => m.id === selectedId) ??
    VISUALIZATION_REGISTRY.find((m) => m.id === selectedId) ??
    filteredModules[0];

  const domains: (VisualizationDomain | 'all')[] = [
    'all',
    'web',
    'networking',
    'algorithms',
    'os',
    'database',
  ];

  const handleSelectModule = (id: string) => {
    onNavigate(`/studio/${id}`);
    if (isMobile) setSidebarOpen(false);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--vt-bg)', color: 'var(--vt-text)', position: 'relative' }}>
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 6, 23, 0.55)',
            zIndex: 40,
          }}
        />
      )}

      {/* Collapsible & Responsive Sidebar */}
      <aside
        style={{
          position: isMobile ? 'fixed' : 'relative',
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: isMobile ? 50 : 1,
          width: sidebarOpen ? 308 : 0,
          flexShrink: 0,
          background: 'var(--vt-sidebar)',
          borderRight: sidebarOpen ? '1px solid var(--vt-border)' : 'none',
          padding: sidebarOpen ? 20 : 0,
          opacity: sidebarOpen ? 1 : 0,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          transition: 'width 0.25s ease, padding 0.25s ease, opacity 0.2s ease',
        }}
      >
        {/* Brand Header (clicks back to Home) + Collapse Button */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, minWidth: 266 }}>
          <button
            onClick={() => onNavigate('/')}
            title={locale === 'vi' ? 'Về Trang chủ' : 'Back to Home'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'transparent',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #38bdf8, #2563eb)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
              }}
            >
              <Eye size={19} color="#ffffff" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 17, letterSpacing: '-0.02em', color: 'var(--vt-text)' }}>
                {t(ui.appTitle)}
              </div>
              <div style={{ fontSize: 11, color: 'var(--vt-text-muted)' }}>{t(ui.appSubtitle)}</div>
            </div>
          </button>

          <button
            onClick={() => setSidebarOpen(false)}
            title={locale === 'vi' ? 'Thu gọn menu' : 'Collapse sidebar'}
            style={{
              padding: 6,
              borderRadius: 8,
              border: '1px solid var(--vt-border-strong)',
              background: 'var(--vt-surface-2)',
              color: 'var(--vt-text-muted)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            <PanelLeftClose size={16} />
          </button>
        </div>

        {/* Theme + Language Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, minWidth: 266 }}>
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? t(ui.lightMode) : t(ui.darkMode)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 10px',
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
          </button>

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
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', minWidth: 266 }}>
          <Search
            size={15}
            color="var(--vt-text-muted)"
            style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(ui.searchPlaceholder)}
            style={{
              width: '100%',
              padding: '9px 10px 9px 32px',
              borderRadius: 9,
              border: '1px solid var(--vt-border-strong)',
              background: 'var(--vt-surface-2)',
              color: 'var(--vt-text)',
              fontSize: 13,
            }}
          />
        </div>

        {/* Domain Filter Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, minWidth: 266 }}>
          {domains.map((dom) => {
            const active = selectedDomain === dom;
            return (
              <button
                key={dom}
                onClick={() => setSelectedDomain(dom)}
                style={{
                  padding: '4px 9px',
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 600,
                  border: '1px solid',
                  borderColor: active ? 'var(--vt-accent)' : 'var(--vt-border)',
                  background: active ? 'var(--vt-accent-soft)' : 'var(--vt-surface)',
                  color: active ? 'var(--vt-accent)' : 'var(--vt-text-muted)',
                  cursor: 'pointer',
                }}
              >
                {t(DOMAIN_LABELS[dom])}
              </button>
            );
          })}
        </div>

        <div style={{ fontSize: 11, color: 'var(--vt-text-muted)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700, minWidth: 266 }}>
          {t(ui.modelsCount)} ({filteredModules.length})
        </div>

        {/* Module List */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', minWidth: 266 }}>
          {filteredModules.length === 0 && (
            <div style={{ fontSize: 13, color: 'var(--vt-text-muted)', padding: 8 }}>{t(ui.emptyState)}</div>
          )}
          {filteredModules.map((item) => {
            const active = item.id === activeModule?.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectModule(item.id)}
                style={{
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid',
                  borderColor: active ? 'var(--vt-accent)' : 'transparent',
                  background: active ? 'var(--vt-accent-soft)' : 'transparent',
                  color: active ? 'var(--vt-text)' : 'var(--vt-text-muted)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ fontWeight: 650, fontSize: 13.5 }}>{t(item.title)}</div>
                <div style={{ fontSize: 11, color: active ? 'var(--vt-accent)' : 'var(--vt-text-muted)', marginTop: 3 }}>
                  {t(DOMAIN_LABELS[item.domain])}
                </div>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Workspace */}
      <main
        style={{
          flex: 1,
          minWidth: 0,
          padding: isMobile ? '16px' : '24px 36px',
          maxWidth: sidebarOpen ? 1160 : 1380,
          margin: '0 auto',
          width: '100%',
          transition: 'max-width 0.25s ease',
        }}
      >
        {!sidebarOpen && (
          <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setSidebarOpen(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 12px',
                  borderRadius: 9,
                  border: '1px solid var(--vt-border-strong)',
                  background: 'var(--vt-surface)',
                  color: 'var(--vt-text)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <PanelLeftOpen size={16} color="var(--vt-accent)" />
                <span>{locale === 'vi' ? 'Mở danh mục' : 'Open Menu'}</span>
              </button>

              <button
                onClick={() => onNavigate('/')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 12px',
                  borderRadius: 9,
                  border: '1px solid var(--vt-border-strong)',
                  background: 'var(--vt-surface)',
                  color: 'var(--vt-text)',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Home size={15} />
                <span>{locale === 'vi' ? 'Trang chủ' : 'Home'}</span>
              </button>
            </div>

            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--vt-text-muted)' }}>
              {t(ui.appTitle)}
            </span>
          </div>
        )}

        {activeModule ? (
          <SimulationWorkspace key={activeModule.id} module={activeModule} />
        ) : (
          <p style={{ color: 'var(--vt-text-muted)' }}>{t(ui.emptyState)}</p>
        )}
      </main>
    </div>
  );
}

function RouterView() {
  const [path, setPath] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextPath: string) => {
    if (nextPath !== path) {
      window.history.pushState({}, '', nextPath);
      setPath(nextPath);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  let pageKey = '404';
  let pageNode = <NotFoundPage path={path} onNavigate={navigate} />;

  if (path === '/' || path === '') {
    pageKey = 'home';
    pageNode = <HomePage onNavigate={navigate} />;
  } else if (path === '/studio' || path === '/studio/') {
    pageKey = 'studio';
    pageNode = <StudioLayout selectedId={VISUALIZATION_REGISTRY[0]?.id ?? ''} onNavigate={navigate} />;
  } else if (path.startsWith('/studio/')) {
    const id = path.slice('/studio/'.length).replace(/\/+$/, '');
    const exists = VISUALIZATION_REGISTRY.some((m) => m.id === id);
    if (exists) {
      pageKey = 'studio';
      pageNode = <StudioLayout selectedId={id} onNavigate={navigate} />;
    }
  }

  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
    >
      {pageNode}
    </motion.div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <RouterView />
      </I18nProvider>
    </ThemeProvider>
  );
}
