import { createContext, useContext, useState, ReactNode } from 'react';
import { Locale, LocalizedText, VisualizationDomain } from './types';

export const DOMAIN_LABELS: Record<VisualizationDomain | 'all', LocalizedText> = {
  all: { en: 'All Topics', vi: 'Tất cả chủ đề' },
  web: { en: 'Web Engineering', vi: 'Kiến trúc Web' },
  networking: { en: 'Networking', vi: 'Mạng máy tính' },
  algorithms: { en: 'Algorithms & DSA', vi: 'Thuật toán & CTDL' },
  os: { en: 'Operating Systems', vi: 'Hệ điều hành' },
  database: { en: 'Databases', vi: 'Cơ sở dữ liệu' },
};

const UI_STRINGS = {
  appTitle: { en: 'Vision Teller', vi: 'Vision Teller' },
  appSubtitle: {
    en: 'Interactive CS & Web Visualizer',
    vi: 'Trực quan hóa Khoa học Máy tính & Web',
  },
  lightMode: {
    en: 'Switch to Light Mode',
    vi: 'Chuyển sang giao diện Sáng',
  },
  darkMode: {
    en: 'Switch to Dark Mode',
    vi: 'Chuyển sang giao diện Tối',
  },
  searchPlaceholder: {
    en: 'Search visualizations...',
    vi: 'Tìm kiếm mô hình...',
  },
  modelsCount: {
    en: 'Visualizations',
    vi: 'Danh sách mô hình',
  },
  stepLabel: {
    en: 'Step',
    vi: 'Bước',
  },
  play: {
    en: 'Play',
    vi: 'Chạy mô phỏng',
  },
  pause: {
    en: 'Pause',
    vi: 'Tạm dừng',
  },
  resetTitle: {
    en: 'Reset to beginning',
    vi: 'Làm lại từ đầu',
  },
  prevTitle: {
    en: 'Previous step',
    vi: 'Bước trước',
  },
  nextTitle: {
    en: 'Next step',
    vi: 'Bước tiếp theo',
  },
  speedLabel: {
    en: 'Speed:',
    vi: 'Tốc độ:',
  },
  emptyState: {
    en: 'No matching visualizations found.',
    vi: 'Không tìm thấy mô hình phù hợp.',
  },
} as const;

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (text: LocalizedText) => string;
  ui: typeof UI_STRINGS;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('vi');

  const t = (text: LocalizedText) => text[locale];

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, ui: UI_STRINGS }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
