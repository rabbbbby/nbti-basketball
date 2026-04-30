import { Globe2, HelpCircle, MonitorSmartphone, Volume2, VolumeX } from 'lucide-react';
import { Language, t } from '../i18n';

interface HeaderProps {
  isMuted: boolean;
  onToggleMute: () => void;
  displayMode: 'portrait' | 'landscape';
  isAutoMode: boolean;
  onToggleDisplayMode: () => void;
  onShowGuide: () => void;
  onShowHome: () => void;
  onShowJudge: () => void;
  onShowGallery: () => void;
  language: Language;
  onCycleLanguage: () => void;
}

export function Header({ isMuted, onToggleMute, displayMode, isAutoMode, onToggleDisplayMode, onShowGuide, onShowHome, onShowJudge, onShowGallery, language, onCycleLanguage }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b-4 border-zinc-900 bg-zinc-950 px-5 py-4 font-lexend font-black uppercase tracking-tighter text-orange-500 shadow-[4px_4px_0px_0px_rgba(255,140,0,1)]">
      <div className="flex items-center gap-2 text-2xl font-black italic tracking-widest">
        <span className="drop-shadow-[2px_2px_0px_#ffffff]">NBTI</span>
        <span className="bg-red-600 px-1 text-[10px] font-bold not-italic tracking-normal text-white">v2.0</span>
      </div>

      <nav className="hidden gap-8 md:flex">
        <button onClick={onShowHome} className="text-orange-500">{t(language, 'navPredict')}</button>
        <button onClick={onShowJudge} className="text-zinc-500 transition hover:text-white">{t(language, 'navJudge')}</button>
        <button onClick={onShowGallery} className="text-zinc-500 transition hover:text-white">{t(language, 'navGallery')}</button>
      </nav>

      <div className="flex gap-3">
        <button onClick={onCycleLanguage} className="flex items-center gap-1 rounded p-2 text-xs transition hover:bg-zinc-800" aria-label="switch language" title="Switch language">
          <Globe2 size={24} />
          <span className="hidden font-black normal-case tracking-normal sm:inline">{language.toUpperCase()}</span>
        </button>
        <button onClick={onToggleDisplayMode} className="flex items-center gap-1 rounded p-2 text-xs transition hover:bg-zinc-800" aria-label="toggle layout" title={displayMode === 'portrait' ? t(language, 'layoutPortrait') : t(language, 'layoutLandscape')}>
          <MonitorSmartphone size={24} />
          <span className="hidden font-black normal-case tracking-normal sm:inline">{displayMode === 'portrait' ? t(language, 'layoutPortrait') : t(language, 'layoutLandscape')}{isAutoMode ? '·Auto' : ''}</span>
        </button>
        <button onClick={onToggleMute} className="rounded p-2 transition hover:bg-zinc-800" aria-label="toggle sound">
          {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
        </button>
        <button onClick={onShowGuide} className="rounded p-2 transition hover:bg-zinc-800" title={t(language, 'helpTitle')}>
          <HelpCircle size={24} />
        </button>
      </div>
    </header>
  );
}

export function Footer({ onShowHome, onShowJudge, onShowGallery, language }: { onShowHome: () => void; onShowJudge: () => void; onShowGallery: () => void; language: Language }) {
  return (
    <footer className="fixed bottom-0 left-0 z-50 flex h-20 w-full items-center justify-around border-t-4 border-zinc-900 bg-zinc-950 md:hidden">
      <button onClick={onShowHome} className="flex scale-105 flex-col items-center justify-center bg-orange-500 p-2 text-black transition-transform active:scale-95">
        <span className="text-xl">🏀</span>
        <span className="font-lexend text-[10px] font-bold uppercase">{t(language, 'navPredict')}</span>
      </button>
      <button onClick={onShowJudge} className="flex flex-col items-center justify-center p-2 text-zinc-400 transition-transform active:scale-95">
        <span className="text-xl">💀</span>
        <span className="font-lexend text-[10px] font-bold uppercase">{t(language, 'navJudge')}</span>
      </button>
      <button onClick={onShowGallery} className="flex flex-col items-center justify-center p-2 text-zinc-400 transition-transform active:scale-95">
        <span className="text-xl">📄</span>
        <span className="font-lexend text-[10px] font-bold uppercase">{t(language, 'navGallery')}</span>
      </button>
    </footer>
  );
}
