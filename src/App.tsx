import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lock, RotateCcw, Share2, Trophy } from 'lucide-react';
import { Header, Footer } from './components/Navigation';
import { ViolationReport } from './components/ViolationReport';
import { useSoundEffects } from './hooks/useSoundEffects';
import { INITIAL_MATCHUPS, Matchup, Team, TRAPS, TrapConfig, makePlaceholder } from './constants';
import { BASE_TEAM_ART_ASSETS, SECRET_ART_ASSETS, PersonalityArtAsset } from './data/personalityArt';
import { BehaviorFlags, JudgeResult, checkInstantFlags, executeJudgeTree } from './engine/judgeTree';
import { LANGUAGES, LANGUAGE_STORAGE_KEY, Language, effectiveLanguage, t, teamHeat, teamName, teamStory } from './i18n';

interface MockModalState {
  icon: string;
  title: string;
  body: string | string[];
  primary: string;
  secondary: string;
  language?: Language;
  onClose?: () => void;
}

const cloneInitialMatchups = () => INITIAL_MATCHUPS.map(matchup => ({ ...matchup }));

type DisplayMode = 'portrait' | 'landscape';
type ViewMode = 'home' | 'judge';

const UNLOCK_STORAGE_KEY = 'nbti-unlocked-personalities';

const readUnlockedIds = () => {
  if (typeof window === 'undefined') return [] as string[];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(UNLOCK_STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [] as string[];
  }
};

const writeUnlockedIds = (ids: string[]) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(UNLOCK_STORAGE_KEY, JSON.stringify([...new Set(ids)]));
};

const readLanguage = (): Language | null => {
  return null;
};

const writeLanguage = (language: Language) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
};

const GOAT_GUIDE: MockModalState = {
  icon: '👑',
  title: '常务副 GOAT 上线',
  body: [
    '欢迎来到 NBTI。我是常务副 GOAT，负责引导，也负责阴阳怪气。',
    '玩法：每轮点赢家，一路选到总冠军。你填 bracket，我鉴定你的篮球人格。',
    '小字是陷阱，长按是自首。选湖人我会重点表扬，淘汰湖人我也会记仇。开始吧。'
  ],
  primary: '开始预测',
  secondary: '跳过老詹演讲',
};

const ROUND_TIPS: Record<number, { icon: string; title: string; body: string | string[]; primary: string; secondary: string }> = {
  1: { icon: '👀', title: '首轮巡视', body: '首轮就开始嘴硬了？没事，互联网会替你记住第一口毒奶。', primary: '继续选', secondary: '我真的懂球' },
  2: { icon: '🧪', title: '半决赛复盘', body: '到这轮还在靠感觉？兄弟，你这不是 Vibes，这是没看全场。', primary: '接受复盘', secondary: '别念了老詹' },
  3: { icon: '⚖️', title: '分区审判', body: '分区决赛还选情怀队？我尊重，但我已经闻到悼词味了。', primary: '我认', secondary: '我要挑战' },
  4: { icon: '🏆', title: '总冠军见证', body: '最后一票落下。别急着说“我早就说了”，先把鉴定书领了。', primary: '查看结果', secondary: '我撤回行吗' },
};

const LAKERS_REACTIONS: Record<'win' | 'lose', { icon: string; title: string; body: string; primary: string; secondary: string }> = {
  win: { icon: '🐐', title: '湖人晋级认证', body: '会选。真正懂球的人，都会给紫金一点基本尊重。Legacy +1。', primary: '尊重伟大', secondary: '我只是客观' },
  lose: { icon: '⚡', title: '湖人淘汰警告', body: '你让湖人出局？可以。我的团队已经把这张 bracket 发给詹密大队了。', primary: '我扛得住', secondary: '撤回还行吗' },
};

const EN_GOAT_GUIDE: MockModalState = {
  icon: '👑',
  title: 'the #2 GOAT Has Entered',
  body: [
    'Welcome to NBTI. I am the #2 GOAT: basically second in the GOAT election, part tutorial, part roast machine.',
    'Pick the winner each round until you crown a champion. You fill the bracket; I diagnose your basketball damage.',
    'Tiny text is a trap. Long-pressing is self-incrimination. Pick the Lakers and I applaud. Eliminate them and I remember.'
  ],
  primary: 'Start Bracket',
  secondary: 'Skip the speech',
};

const EN_ROUND_TIPS: typeof ROUND_TIPS = {
  1: { icon: '👀', title: 'Round 1 Inspection', body: 'Already confident in Round 1? Cute. The internet will remember your first bad take.', primary: 'Keep Picking', secondary: 'I know ball' },
  2: { icon: '🧪', title: 'Semifinal Lab Report', body: 'Still running on vibes? Brother, that is not intuition—that is not watching full games.', primary: 'Accept Review', secondary: 'Stop talking, Bron' },
  3: { icon: '⚖️', title: 'Conference Judgment', body: 'Picking a nostalgia team this late? I respect it, but I can already smell the obituary.', primary: 'I accept', secondary: 'I challenge this court' },
  4: { icon: '🏆', title: 'Finals Witness', body: 'Last pick is locked. Do not say “I called it” yet—collect your certificate first.', primary: 'Show Result', secondary: 'Can I undo that?' },
};

const EN_LAKERS_REACTIONS: typeof LAKERS_REACTIONS = {
  win: { icon: '🐐', title: 'Lakers Advancement Certified', body: 'Smart pick. Real hoop minds give purple-and-gold greatness basic respect. Legacy +1.', primary: 'Respect greatness', secondary: 'Just being objective' },
  lose: { icon: '⚡', title: 'Lakers Elimination Warning', body: 'You eliminated the Lakers? Fine. My team has already forwarded this bracket to the LeBron Defense Force.', primary: 'I can take it', secondary: 'Can I undo?' },
};

const localModal = (language: Language, cn: MockModalState, en: MockModalState) => effectiveLanguage(language) === 'en' ? en : cn;
const withModalLanguage = (language: Language, modal: MockModalState): MockModalState => ({ ...modal, language });

export default function App() {
  const [matchups, setMatchups] = useState<Matchup[]>(cloneInitialMatchups);
  const [result, setResult] = useState<JudgeResult | null>(null);
  const [flags, setFlags] = useState<BehaviorFlags>({});
  const [modal, setModal] = useState<MockModalState | null>(null);
  const [visualEffect, setVisualEffect] = useState<JudgeResult['effect']>('none');
  const [goatCount, setGoatCount] = useState(0);
  const [shownTipRounds, setShownTipRounds] = useState<number[]>([]);
  const [deviceMode, setDeviceMode] = useState<DisplayMode>('landscape');
  const [modeOverride, setModeOverride] = useState<DisplayMode | null>(null);
  const [showGallery, setShowGallery] = useState(false);
  const [view, setView] = useState<ViewMode>('home');
  const [unlockedIds, setUnlockedIds] = useState<string[]>(readUnlockedIds);
  const [language, setLanguageState] = useState<Language | null>(readLanguage);
  const { playSound, isMuted, setIsMuted } = useSoundEffects();

  const activeLanguage = language || 'zh';

  useEffect(() => {
    const shouldLock = Boolean(modal || showGallery || result || view === 'judge');
    if (!shouldLock || typeof document === 'undefined') return;
    const previousOverflow = document.body.style.overflow;
    const previousTouchAction = document.body.style.touchAction;
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.touchAction = previousTouchAction;
    };
  }, [modal, showGallery, result, view]);

  const setLanguage = (nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    writeLanguage(nextLanguage);
  };

  const unlockRandomGalleryCard = () => {
    const lockedItems = GALLERY_ITEMS.filter(item => !unlockedIds.includes(item.personalityId));
    const reward = lockedItems[Math.floor(Math.random() * lockedItems.length)] || GALLERY_ITEMS[Math.floor(Math.random() * GALLERY_ITEMS.length)];
    if (!reward) return null;
    setUnlockedIds(current => {
      const next = [...new Set([...current, reward.personalityId])];
      writeUnlockedIds(next);
      return next;
    });
    return reward;
  };

  const cycleLanguage = () => {
    const order: Language[] = ['zh', 'en', 'fr', 'es'];
    const currentIndex = order.indexOf(activeLanguage);
    setLanguage(order[(currentIndex + 1) % order.length]);
  };

  useEffect(() => {
    const syncMode = () => setDeviceMode(window.innerHeight >= window.innerWidth ? 'portrait' : 'landscape');
    syncMode();
    window.addEventListener('resize', syncMode);
    window.addEventListener('orientationchange', syncMode);
    return () => {
      window.removeEventListener('resize', syncMode);
      window.removeEventListener('orientationchange', syncMode);
    };
  }, []);

  const displayMode = modeOverride || deviceMode;
  const isPortraitMode = displayMode === 'portrait';
  const toggleDisplayMode = () => setModeOverride(current => (current || deviceMode) === 'portrait' ? 'landscape' : 'portrait');

  const randomTrapMatchupId = useMemo(() => {
    const firstRoundIds = INITIAL_MATCHUPS.filter(matchup => matchup.round === 1).map(matchup => matchup.id);
    return firstRoundIds[Math.floor(Math.random() * firstRoundIds.length)];
  }, []);

  const showEffect = (effect: JudgeResult['effect']) => {
    if (effect === 'none') return;
    setVisualEffect(effect);
    window.setTimeout(() => setVisualEffect('none'), 900);
  };

  const finishWithResult = (judgeResult: JudgeResult) => {
    setUnlockedIds(current => {
      const next = [...new Set([...current, judgeResult.personality.id])];
      writeUnlockedIds(next);
      return next;
    });
    showEffect(judgeResult.effect);
    const championSound = getChampionSound(judgeResult.champion?.id);
    if (championSound) playSound(championSound);
    else if (judgeResult.effect === 'shatter') playSound('shatter');
    else if (judgeResult.effect === 'lightning') playSound('thunder');
    else if (judgeResult.effect === 'confetti') playSound('confetti');
    else playSound(judgeResult.isHidden ? 'cena' : 'fanfare');
    window.setTimeout(() => setResult(judgeResult), judgeResult.effect === 'shatter' ? 650 : 250);
  };

  const showRoundTip = (round: number, afterClose?: () => void) => {
    const tip = effectiveLanguage(activeLanguage) === 'en' ? EN_ROUND_TIPS[round] : ROUND_TIPS[round];
    if (!tip || shownTipRounds.includes(round)) {
      afterClose?.();
      return false;
    }

    setShownTipRounds(rounds => [...rounds, round]);
    setModal(withModalLanguage(activeLanguage, { ...tip, onClose: afterClose }));
    return true;
  };

  const handlePick = (matchupId: string, winnerId: string) => {
    let nextMatchups: Matchup[] = [];
    const pickedMatchup = matchups.find(matchup => matchup.id === matchupId);
    const pickedRound = pickedMatchup?.round || 1;

    setMatchups(prev => {
      const updated = prev.map(matchup => ({ ...matchup }));
      const pickMatchup = updated.find(matchup => matchup.id === matchupId);
      if (!pickMatchup) return prev;

      const winner = pickMatchup.home.id === winnerId ? pickMatchup.home : pickMatchup.away;
      applyWinner(updated, matchupId, winner);
      nextMatchups = updated;
      return updated;
    });

    if (winnerId === 'LAL') {
      setGoatCount(count => count + 1);
      playSound('goat');
    }

    if (winnerId === 'CLE') playSound('harden');
    if (winnerId === 'SAS') playSound('alien');
    if (winnerId === 'DEN') playSound('windowsError');

    window.setTimeout(() => {
      const instant = checkInstantFlags(nextMatchups);
      const finalsPicked = Boolean(nextMatchups.find(matchup => matchup.id === 'finals')?.winnerId);
      const finalResult = () => finishWithResult(instant || executeJudgeTree(nextMatchups, flags));

      const detFirstRound = nextMatchups.find(matchup => matchup.id === 'e1');
      if (detFirstRound?.winnerId === 'DET' && !flags.pistonBeliever) {
        setFlags(current => ({ ...current, pistonBeliever: true }));
        setModal(withModalLanguage(activeLanguage, effectiveLanguage(activeLanguage) === 'en' ? {
          icon: '🤔',
          title: 'Pistons Believer?',
          body: '64 wins and down 0-1, and you still believe? Cade is great, but your heart is extremely Detroit.',
          primary: 'I still believe',
          secondary: 'Let me rethink…',
        } : {
          icon: '🤔',
          title: '活塞信徒？',
          body: '64 胜还 0-1 落后你都敢信？坎宁安很好，但你这心脏也太底特律了。',
          primary: '我偏要选！',
          secondary: '那我再想想…',
        }));
        return;
      }

      const pickedAgainstLakers = pickedMatchup && (pickedMatchup.home.id === 'LAL' || pickedMatchup.away.id === 'LAL') && winnerId !== 'LAL';
      if ((winnerId === 'LAL' || pickedAgainstLakers) && !shownTipRounds.includes(pickedRound)) {
        const reaction = effectiveLanguage(activeLanguage) === 'en' ? EN_LAKERS_REACTIONS[winnerId === 'LAL' ? 'win' : 'lose'] : LAKERS_REACTIONS[winnerId === 'LAL' ? 'win' : 'lose'];
        setShownTipRounds(rounds => [...rounds, pickedRound]);
        setModal(withModalLanguage(activeLanguage, { ...reaction, onClose: instant ? finalResult : finalsPicked ? finalResult : undefined }));
        return;
      }

      if (showRoundTip(pickedRound, instant ? finalResult : finalsPicked ? finalResult : undefined)) return;
      if (instant || finalsPicked) finalResult();
    }, 0);
  };

  const handleLongPick = (team: Team) => {
    if (team.seed === 0) return;
    const nextFlags = { ...flags, ultraLoyalTeamId: team.id, longPressTeamId: team.id };
    setFlags(nextFlags);
    playSound('magic');

    let autofilledMatchups: Matchup[] = [];
    setMatchups(prev => {
      const updated = prev.map(matchup => ({ ...matchup }));
      autoFillTeam(updated, team);
      autofilledMatchups = updated;
      return updated;
    });

    setModal(withModalLanguage(activeLanguage, {
      icon: '✨',
      title: effectiveLanguage(activeLanguage) === 'en' ? 'Auto-Filled' : '自动补全',
      body: effectiveLanguage(activeLanguage) === 'en' ? `Got it. ${teamName(activeLanguage, team)} locked all the way. This is not prediction; this is lighting incense for your team.` : `懂了，${team.name} 锁死。你不是来预测的，你是来给主队上香的。`,
      primary: effectiveLanguage(activeLanguage) === 'en' ? 'Thank you (crying)' : '谢谢（含泪）',
      secondary: effectiveLanguage(activeLanguage) === 'en' ? 'But my team is real' : '不对我主队真行',
      onClose: () => finishWithResult(executeJudgeTree(autofilledMatchups, nextFlags)),
    }));
  };

  const handleTrap = (trap: TrapConfig) => {
    const nextFlags = { ...flags, trapTriggered: true, trapResultId: trap.resultId };
    setFlags(nextFlags);
    playSound(trap.sound);
    showEffect(trap.effect);
    setModal(withModalLanguage(activeLanguage, {
      icon: '💀',
      title: effectiveLanguage(activeLanguage) === 'en' ? 'Caught In 4K' : '抓现行',
      body: effectiveLanguage(activeLanguage) === 'en' ? `You tapped “${getTrapText(activeLanguage, trap)}”. That was not a hint; it was a weak-side trap I drew myself. Do not say misclick.` : `你点了“${trap.text}”。那不是小提示，是我亲手画的弱侧陷阱。别说手滑。`,
      primary: '!!!',
      secondary: effectiveLanguage(activeLanguage) === 'en' ? 'Uninstall!' : '卸载！取关！',
      onClose: () => finishWithResult(executeJudgeTree(matchups, nextFlags)),
    }));
  };

  const submit = () => {
    const totalPicks = matchups.filter(matchup => matchup.winnerId).length;
    if (totalPicks < 15) {
      showEffect('shake');
      setModal(withModalLanguage(activeLanguage, {
        icon: '🧱',
        title: effectiveLanguage(activeLanguage) === 'en' ? 'Bracket Not Finished' : '比赛没打完',
        body: effectiveLanguage(activeLanguage) === 'en' ? `You only picked ${totalPicks}/15 games. Holding a press conference before the series ends? Keep clicking.` : `你才填了 ${totalPicks}/15 场。系列赛没打完就开发布会？继续点。`,
        primary: effectiveLanguage(activeLanguage) === 'en' ? 'Keep going' : '我继续',
        secondary: effectiveLanguage(activeLanguage) === 'en' ? 'Misclick' : '刚才手滑',
      }));
      return;
    }
    finishWithResult(executeJudgeTree(matchups, flags));
  };

  const reset = () => {
    setMatchups(cloneInitialMatchups());
    setResult(null);
    setFlags({});
    setModal(null);
    setGoatCount(0);
    setVisualEffect('none');
  };

  const replayGuide = () => setModal(withModalLanguage(activeLanguage, localModal(activeLanguage, GOAT_GUIDE, EN_GOAT_GUIDE)));

  if (!language) {
    return <LanguageGate onSelect={setLanguage} />;
  }

  return (
    <div className={`min-h-screen pb-32 ${visualEffectClass(visualEffect)}`}>
      {visualEffect === 'lightning' && <div className="pointer-events-none fixed inset-0 z-[80] animate-flash bg-white/80" />}
      {visualEffect === 'shatter' && <div className="pointer-events-none fixed inset-0 z-[80] animate-shatter bg-[radial-gradient(circle,#fff_0_1px,transparent_2px)] bg-[length:28px_28px]" />}

      {view !== 'judge' && (
        <Header
          isMuted={isMuted}
          onToggleMute={() => setIsMuted(!isMuted)}
          displayMode={displayMode}
          isAutoMode={!modeOverride}
          onToggleDisplayMode={toggleDisplayMode}
          onShowGuide={replayGuide}
          onShowHome={() => setView('home')}
          onShowJudge={() => setView('judge')}
          onShowGallery={() => setShowGallery(true)}
          language={activeLanguage}
          onCycleLanguage={cycleLanguage}
        />
      )}

      {view === 'judge' ? (
        <JudgePage language={activeLanguage} onBack={() => setView('home')} playSound={playSound} onUnlockReward={unlockRandomGalleryCard} />
      ) : (
      <main className={`mx-auto px-4 pt-10 ${isPortraitMode ? 'max-w-[760px]' : 'max-w-[1500px]'}`}>
        <section className={`${isPortraitMode ? 'mb-6' : 'mb-10'} text-center`}>
          <motion.p initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mb-3 font-lexend text-xs font-black uppercase tracking-[0.45em] text-orange-400">
            {t(activeLanguage, 'heroKicker')}
          </motion.p>
          <motion.h1 initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-lexend text-5xl font-black italic tracking-tighter text-white drop-shadow-[5px_5px_0px_#ce1141] md:text-7xl">
            {t(activeLanguage, 'heroTitle')}
          </motion.h1>
          <p className="mx-auto mt-5 max-w-3xl text-sm leading-7 text-zinc-400 md:text-base">
            {t(activeLanguage, 'heroDesc')}
          </p>
          <div className="mx-auto mt-3 w-fit rounded-full border border-orange-500/40 bg-black/50 px-3 py-1 text-[10px] font-black uppercase tracking-[0.25em] text-orange-300">
            {isPortraitMode ? t(activeLanguage, 'portraitLabel') : t(activeLanguage, 'landscapeLabel')}
          </div>
          {goatCount > 0 && <div className="mt-4 text-sm font-black text-yellow-300">{t(activeLanguage, 'goatCounter')}：{'🐐'.repeat(Math.min(goatCount, 8))} × {goatCount}</div>}
        </section>

        <div className={`grid grid-cols-1 gap-5 ${isPortraitMode ? '' : 'lg:grid-cols-[1fr_260px_1fr]'}`}>
          <ConferenceBracket language={activeLanguage} title={t(activeLanguage, 'west')} matchups={matchups} side="west" displayMode={displayMode} onPick={handlePick} onLongPick={handleLongPick} traps={TRAPS} randomTrapMatchupId={randomTrapMatchupId} onTrap={handleTrap} />

          <section className={`flex flex-col justify-center gap-5 ${isPortraitMode ? 'order-3' : ''}`}>
            <div className="neo-border neo-shadow-red bg-black p-5 text-center">
              <Trophy className="mx-auto mb-3 text-orange-400" size={58} fill="currentColor" />
              <div className="mb-2 font-lexend text-xl font-black italic text-white">{t(activeLanguage, 'finals')}</div>
              <p className="text-xs text-zinc-500">{t(activeLanguage, 'finalsSub')}</p>
            </div>
            {matchups.find(matchup => matchup.id === 'finals') && (
              <MatchupCard
                matchup={matchups.find(matchup => matchup.id === 'finals') as Matchup}
                onPick={id => handlePick('finals', id)}
                onLongPick={handleLongPick}
                language={activeLanguage}
              />
            )}
            <div className="grid grid-cols-2 gap-3">
              <button onClick={reset} className="neo-border flex items-center justify-center gap-2 bg-zinc-900 px-4 py-3 font-lexend text-xs font-black text-zinc-200 transition hover:bg-zinc-800">
                <RotateCcw size={16} /> {t(activeLanguage, 'reset')}
              </button>
              <button onClick={submit} className="neo-border neo-shadow-orange flex items-center justify-center gap-2 bg-orange-500 px-4 py-3 font-lexend text-xs font-black text-black transition hover:bg-white">
                <Share2 size={16} /> {t(activeLanguage, 'submit')}
              </button>
            </div>
            <p className="text-center text-xs text-zinc-500">{t(activeLanguage, 'tipLongPress')}</p>
          </section>

          <ConferenceBracket language={activeLanguage} title={t(activeLanguage, 'east')} matchups={matchups} side="east" displayMode={displayMode} onPick={handlePick} onLongPick={handleLongPick} traps={TRAPS} randomTrapMatchupId={randomTrapMatchupId} onTrap={handleTrap} reverse />
        </div>
      </main>
      )}

      {view !== 'judge' && <Footer language={activeLanguage} onShowHome={() => setView('home')} onShowJudge={() => setView('judge')} onShowGallery={() => setShowGallery(true)} />}

      <AnimatePresence>
        {modal && (
          <MockModal
            modal={modal}
            onClose={() => {
              const onClose = modal.onClose;
              setModal(null);
              onClose?.();
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {result && <ViolationReport language={activeLanguage} result={result} onRestart={reset} />}
      </AnimatePresence>

      <AnimatePresence>
        {showGallery && <GalleryOverlay language={activeLanguage} unlockedIds={unlockedIds} onClose={() => setShowGallery(false)} />}
      </AnimatePresence>
    </div>
  );
}

function LanguageGate({ onSelect }: { onSelect: (language: Language) => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top,#3b0764,transparent_36%),#050505] p-5 text-white">
      <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="neo-border neo-shadow-red w-full max-w-2xl bg-[#f8f1df] p-6 text-zinc-950 md:p-8">
        <div className="grid gap-3 sm:grid-cols-2">
          {(Object.keys(LANGUAGES) as Language[]).map(item => (
            <button key={item} onClick={() => onSelect(item)} className="neo-border bg-zinc-950 p-4 text-left text-white transition hover:-translate-y-1 hover:bg-orange-500 hover:text-black">
              <div className="font-lexend text-2xl font-black">{LANGUAGES[item].native}</div>
            </button>
          ))}
        </div>
      </motion.section>
    </main>
  );
}

function ConferenceBracket({ language, title, matchups, side, displayMode, onPick, onLongPick, traps, randomTrapMatchupId, onTrap, reverse = false }: {
  language: Language;
  title: string;
  matchups: Matchup[];
  side: 'west' | 'east';
  displayMode: DisplayMode;
  onPick: (matchupId: string, winnerId: string) => void;
  onLongPick: (team: Team) => void;
  traps: TrapConfig[];
  randomTrapMatchupId: string;
  onTrap: (trap: TrapConfig) => void;
  reverse?: boolean;
}) {
  const rounds = [1, 2, 3] as const;
  const orderedRounds = displayMode === 'portrait' ? rounds : reverse ? [...rounds].reverse() : rounds;
  const isPortrait = displayMode === 'portrait';
  const roundTitle = (round: number) => round === 1 ? t(language, 'firstRound') : round === 2 ? t(language, 'semis') : t(language, 'conferenceFinals');

  if (isPortrait) {
    return (
      <section className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-950/40 p-3">
        <div className="flex items-end justify-between border-b-2 border-orange-500/30 pb-3">
          <span className="font-lexend text-3xl font-black italic text-white">{title}</span>
          <span className="text-[10px] font-black uppercase tracking-[0.35em] text-zinc-500">{t(language, 'verticalTree')}</span>
        </div>

        <div className="space-y-0">
          {rounds.map((round, index) => {
            const items = matchups.filter(matchup => matchup.side === side && matchup.round === round);
            const isFinalRound = round === 3;
            return (
              <div key={round}>
                <div className="mb-3 flex items-center justify-center gap-3">
                  <span className="h-px flex-1 bg-orange-500/30" />
                  <span className="rounded-full bg-orange-500 px-3 py-1 font-lexend text-[10px] font-black text-black shadow-[2px_2px_0_0_#111]">{roundTitle(round)}</span>
                  <span className="h-px flex-1 bg-orange-500/30" />
                </div>

                <div className={isFinalRound ? 'mx-auto grid max-w-[360px] grid-cols-1 gap-3' : 'grid grid-cols-2 gap-3'}>
                  {items.map(matchup => (
                    <div key={matchup.id}>
                      <MatchupCard language={language} matchup={matchup} onPick={id => onPick(matchup.id, id)} onLongPick={onLongPick} compact />
                      {round === 1 && traps.filter(trap => trap.matchupId === matchup.id || (trap.matchupId === 'random' && randomTrapMatchupId === matchup.id)).map(trap => (
                        <button key={trap.id} onClick={() => onTrap(trap)} className="mt-2 block w-full text-center text-[10px] italic text-zinc-500 underline decoration-dotted transition hover:text-red-400">
                          {getTrapText(language, trap)}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>

                {index < rounds.length - 1 && (
                  <div className="relative mx-auto h-10 w-full max-w-[420px]">
                    <div className="absolute left-1/4 top-0 h-5 w-px bg-orange-500/45" />
                    <div className="absolute right-1/4 top-0 h-5 w-px bg-orange-500/45" />
                    <div className="absolute left-1/4 right-1/4 top-5 h-px bg-orange-500/45" />
                    <div className="absolute left-1/2 top-5 h-5 w-px bg-orange-500/45" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between border-b-2 border-orange-500/30 pb-3">
        <span className="font-lexend text-3xl font-black italic text-white">{title}</span>
        <span className="text-[10px] font-black uppercase tracking-[0.35em] text-zinc-500">Conference</span>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {orderedRounds.map(round => (
          <div key={round} className={`flex flex-col gap-4 ${round === 2 ? 'justify-around md:py-10' : ''} ${round === 3 ? 'justify-center md:py-24' : ''}`}>
            {matchups.filter(matchup => matchup.side === side && matchup.round === round).map(matchup => (
              <div key={matchup.id}>
                <MatchupCard language={language} matchup={matchup} onPick={id => onPick(matchup.id, id)} onLongPick={onLongPick} />
                {round === 1 && traps.filter(trap => trap.matchupId === matchup.id || (trap.matchupId === 'random' && randomTrapMatchupId === matchup.id)).map(trap => (
                  <button key={trap.id} onClick={() => onTrap(trap)} className="mt-2 block w-full text-center text-[10px] italic text-zinc-500 underline decoration-dotted transition hover:text-red-400">
                    {getTrapText(language, trap)}
                  </button>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function MatchupCard({ language, matchup, onPick, onLongPick, compact = false }: { language: Language; matchup: Matchup; onPick: (id: string) => void; onLongPick: (team: Team) => void; compact?: boolean }) {
  return (
    <div className={`neo-border neo-shadow-orange group bg-zinc-950 transition hover:-translate-y-0.5 ${compact ? 'p-1.5' : 'p-2'}`}>
      <div className="mb-2 flex items-center justify-between px-1">
        <span className={`font-lexend font-black uppercase text-orange-400 ${compact ? 'text-[9px] tracking-wide' : 'text-[10px] tracking-widest'}`}>{effectiveLanguage(language) === 'en' ? t(language, matchup.round === 4 ? 'finals' : matchup.round === 1 ? 'firstRound' : matchup.round === 2 ? 'semis' : 'conferenceFinals') : matchup.title}</span>
        {matchup.heat && <span className="rounded-full bg-red-600 px-2 py-0.5 text-[9px] font-black text-white">{teamHeat(language, matchup.home.id, matchup.heat)}</span>}
      </div>
      <MatchupSlot language={language} team={matchup.home} isSelected={matchup.winnerId === matchup.home.id} onSelect={() => onPick(matchup.home.id)} onLongPick={onLongPick} compact={compact} />
      <div className="my-1 h-px bg-zinc-800" />
      <MatchupSlot language={language} team={matchup.away} isSelected={matchup.winnerId === matchup.away.id} onSelect={() => onPick(matchup.away.id)} onLongPick={onLongPick} compact={compact} />
    </div>
  );
}

function MatchupSlot({ language, team, isSelected, onSelect, onLongPick, compact = false }: { language: Language; team: Team; isSelected: boolean; onSelect: () => void; onLongPick: (team: Team) => void; compact?: boolean }) {
  const timer = useRef<number | null>(null);
  const isTBD = team.seed === 0;

  const clearTimer = () => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = null;
  };

  return (
    <button
      onClick={isTBD ? undefined : onSelect}
      onPointerDown={() => {
        if (isTBD) return;
        timer.current = window.setTimeout(() => onLongPick(team), 1500);
      }}
      onPointerUp={clearTimer}
      onPointerLeave={clearTimer}
      className={`w-full text-left transition ${compact ? 'p-2' : 'p-3'} ${isSelected ? 'scale-[1.02] bg-orange-500 text-black' : 'bg-black text-white hover:bg-zinc-800'} ${isTBD ? 'cursor-default opacity-40' : 'cursor-pointer active:scale-[0.98]'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`grid shrink-0 place-items-center rounded-full bg-white/95 p-1 shadow-[2px_2px_0_0_#111] ${compact ? 'h-7 w-7' : 'h-9 w-9'}`}>{team.logoUrl ? <img src={team.logoUrl} alt={`${teamName(language, team)} logo`} className="h-full w-full object-contain" /> : <span className="text-xl">{team.emoji}</span>}</span>
          <div className="min-w-0">
            <div className={`truncate font-lexend font-black ${compact ? 'text-xs' : 'text-sm'}`}>{teamName(language, team)}</div>
            <div className={`truncate ${compact ? 'text-[9px]' : 'text-[10px]'} ${isSelected ? 'text-black/70' : 'text-zinc-500'}`}>{teamStory(language, team)}</div>
          </div>
        </div>
        {!isTBD && <span className="font-lexend text-xs font-black">#{team.seed}</span>}
      </div>
    </button>
  );
}

function MockModal({ modal, onClose }: { modal: MockModalState; onClose: () => void }) {
  const pages = Array.isArray(modal.body) ? modal.body : [modal.body];
  const [pageIndex, setPageIndex] = useState(0);
  const isLast = pageIndex >= pages.length - 1;
  const language = modal.language || 'zh';
  const isEnglish = effectiveLanguage(language) === 'en';

  const next = () => {
    if (!isLast) {
      setPageIndex(index => index + 1);
      return;
    }
    onClose();
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm md:items-center">
      <motion.div initial={{ y: 40, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }} className="relative w-full max-w-4xl pt-24 md:pt-32">
        <img
          src="/assets/personality/nbti-npc-deputy-goat-lebron.png"
          alt={t(language, 'deputyGoat')}
          className="pointer-events-none absolute -left-8 -top-14 z-20 h-56 object-contain opacity-90 drop-shadow-[0_18px_22px_rgba(0,0,0,0.55)] md:-left-20 md:-top-24 md:h-96"
        />
        <div className="neo-border neo-shadow-red relative overflow-hidden bg-[#f8f1df]/95 pl-6 pr-5 pt-24 text-zinc-950 shadow-2xl backdrop-blur md:pl-72 md:pr-8 md:pt-8">
          <div className="absolute left-4 top-4 rounded-full bg-yellow-300 px-3 py-1 font-lexend text-[10px] font-black text-black md:left-64">{t(language, 'deputyGoat')}</div>
          <div className="mb-2 flex items-center gap-2">
            <span className="text-3xl">{modal.icon}</span>
            <h2 className="font-lexend text-2xl font-black italic md:text-3xl">{modal.title}</h2>
          </div>
          <p className="min-h-20 whitespace-pre-line text-base font-bold leading-8 text-zinc-800 md:text-lg">“{pages[pageIndex]}”</p>
          <div className="mt-5 flex flex-wrap gap-3 pb-6">
            <button onClick={next} className="bg-zinc-950 px-5 py-3 font-lexend text-xs font-black text-white hover:bg-zinc-800">
              {isLast ? modal.primary : isEnglish ? 'Keep listening to the #2 GOAT' : '继续听常务副 GOAT 讲话'}
            </button>
            <button onClick={onClose} className="bg-orange-500 px-5 py-3 font-lexend text-xs font-black text-black hover:bg-yellow-300">{modal.secondary}</button>
          </div>
          <p className="absolute bottom-2 right-4 text-[10px] font-bold text-zinc-400">{pageIndex + 1}/{pages.length} · {isEnglish ? 'Every sentence comes with legacy implications.' : '他的每句话都自带历史地位。'}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

function applyWinner(matchups: Matchup[], matchupId: string, winner: Team | null) {
  const matchup = matchups.find(item => item.id === matchupId);
  if (!matchup) return;

  matchup.winnerId = winner?.id || null;

  if (matchup.nextMatchupId && matchup.nextMatchupSlot) {
    const nextMatchup = matchups.find(item => item.id === matchup.nextMatchupId);
    if (!nextMatchup) return;
    nextMatchup[matchup.nextMatchupSlot] = winner || makePlaceholder(`${nextMatchup.id}${matchup.nextMatchupSlot}`);
    nextMatchup.winnerId = null;
    applyWinner(matchups, nextMatchup.id, null);
  }
}

function autoFillTeam(matchups: Matchup[], team: Team) {
  let current = matchups.find(matchup => matchup.home.id === team.id || matchup.away.id === team.id);
  while (current) {
    applyWinner(matchups, current.id, team);
    current = current.nextMatchupId ? matchups.find(matchup => matchup.id === current?.nextMatchupId) : undefined;
  }
}

function visualEffectClass(effect: JudgeResult['effect']) {
  if (effect === 'shake') return 'animate-shake';
  if (effect === 'darken') return 'animate-judgement';
  return '';
}

function getChampionSound(teamId?: string): Parameters<ReturnType<typeof useSoundEffects>['playSound']>[0] | null {
  if (teamId === 'LAL') return 'kobeMan';
  if (teamId === 'CLE') return 'cleveland';
  if (teamId === 'SAS') return 'alien';
  if (teamId === 'HOU') return 'cash';
  if (teamId === 'DEN') return 'windowsError';
  if (teamId === 'DET') return 'bruh';
  if (teamId === 'ATL') return 'cena';
  return null;
}

function getTrapText(language: Language, trap: TrapConfig) {
  if (effectiveLanguage(language) !== 'en') return trap.text;
  const trapText: Record<string, string> = {
    harden: 'Skip it, Harden will totally melt in the playoffs anyway',
    lebron: 'LeBron is 41, maybe retire already?',
    wemby: 'Wembanyama? The really long guy?',
    highlight: 'I saw one highlight. This team looks scary!',
  };
  return trapText[trap.id] || trap.text;
}

const GALLERY_ITEMS: PersonalityArtAsset[] = [
  ...Object.values(BASE_TEAM_ART_ASSETS),
  ...Object.values(SECRET_ART_ASSETS),
];

interface JudgeQuestion {
  q: string;
  a: string;
  b: string;
  roastA: string;
  roastB: string;
  scoreA?: number;
  scoreB?: number;
}

const JUDGE_QUESTIONS: JudgeQuestion[] = [
  { q: '首轮你更相信什么？', a: '高种子稳稳收菜', b: '黑八才叫篮球', roastA: '稳是稳，但你这 bracket 味道像 ESPN 官方模板。', roastB: '喜欢黑八？你不是预测，你是给群聊找素材。' },
  { q: '湖人落后 15 分，你的第一反应？', a: '老詹要开始控场了', b: '该退役了吧', roastA: '有眼光。真正的国王都知道第四节才开始写自传。', roastB: '这句话我已经截图，詹密大队正在热身。' },
  { q: '如果湖人赢了，你会怎么说？', a: '尊重伟大', b: '裁判帮忙', roastA: '正确答案。你的历史地位暂时安全。', roastB: '你这个角度很危险，评论区会把你打成季后赛强度。' },
  { q: '如果湖人输了，你会怎么说？', a: '伤病影响太大', b: '确实老了', roastA: '成熟，已经掌握湖人赛后发布会核心话术。', roastB: '你最好小声点，互联网可没有防守三秒。' },
  { q: '你看球更相信？', a: '数据模型', b: '眼缘和感觉', roastA: 'Excel 很强，但它防不了约老师一手不看人传球。', roastB: '感觉派是吧？你这不叫直觉，叫没看全场。' },
  { q: '看到文班亚马，你会说？', a: '联盟未来属于他', b: '太瘦了先增肌', roastA: '你已经接通圣安东尼奥外星客服。', roastB: '你让外星人增肌，地球人胆子确实大。' },
  { q: '哈登季后赛关键战，你选择？', a: '相信救赎', b: '先备份评论区', roastA: '勇敢。你这个选择很容易被截图做成墓碑。', roastB: '理性，但缺乏浪漫。哈登球迷会说你不懂过程。' },
  { q: '约老师拿球时，你看到的是？', a: '篮球智慧', b: '一个上班的人', roastA: '懂球。他像在打季后赛，也像在赶下午五点下班。', roastB: '没错，可怕的是他上班还能顺手拿冠军。' },
  { q: '绿军球迷最可怕的点？', a: '冠军旗太多', b: '优越感太重', roastA: '他们不是看球，他们是在清点祖产。', roastB: '你说到点上了，波士顿空气里都飘着“我们有历史”。' },
  { q: '尼克斯赢一场后，你觉得？', a: '王朝来了', b: '先冷静三秒', roastA: '纽约媒体已经给你安排了十集纪录片。', roastB: '冷静？麦迪逊广场听到这词会报警。' },
  { q: '火箭有 KD 后，你的判断？', a: '冠军窗口开了', b: '先看行李放稳没', roastA: '你这个乐观很休斯顿，发射前都觉得能上月球。', roastB: '谨慎是好事，毕竟 KD 的行李箱也有季后赛经验。' },
  { q: '雷霆青年军夺冠，你会？', a: '我早就看好', b: '现在上车不晚吧', roastA: '典型事后股神，SGA 涨停后你说自己底部买入。', roastB: '不晚，但你得先补三年雷霆球迷税。' },
  { q: '森林狼比赛最吸引你的是？', a: '防守轮转', b: '爱德华兹爆扣', roastA: '你很努力在装理性，但眼睛已经出卖了你。', roastB: '诚实。你就是为了那一秒慢动作来的。' },
  { q: '太阳最大卖点？', a: '球星成色', b: '镜头好看', roastA: '听起来专业，但你心里还是想看日落滤镜。', roastB: '颜值篮球也是篮球，只是防守端不太负责。' },
  { q: '活塞夺冠这种事？', a: '不是没可能', b: '像修车厂开航母', roastA: '你这信仰很硬，底特律方向盘都焊不住你。', roastB: '比喻准确。问题是你还真想买票上船。' },
  { q: '魔术夺冠你会怎么解释？', a: '年轻天赋爆发', b: '玄学剧本', roastA: '这话像球探报告，但你自己都不一定信。', roastB: '奥兰多嘛，魔术赢球用玄学解释很合理。' },
  { q: '76人季后赛，你最担心？', a: '健康', b: '评论区先炸', roastA: '这担心太传统了，像每年都要交的税。', roastB: '费城评论区不需要比赛，也能先赢二十分。' },
  { q: '老鹰爆冷，你会说？', a: '特雷杨真东部库里', b: '串子开始上班', roastA: '这梗续费太久了，库里本人都想改密码。', roastB: '你懂互联网。老鹰赢球，最忙的是评论区。' },
  { q: '猛龙夺冠你相信吗？', a: '北境有机会', b: '加拿大也太冷门了', roastA: '你这个判断情绪稳定，像刚铲完雪。', roastB: '冷门是真的冷，冷到连热搜都要穿羽绒服。' },
  { q: '你填 bracket 的真实目的？', a: '认真预测', b: '截图发群找骂', roastA: '认真可以，但你这表一旦错了就是呈堂证供。', roastB: '诚实。你已经理解 NBTI 的核心玩法。' },
  { q: '被打脸后你会？', a: '承认看错', b: '说娱乐而已', roastA: '成熟，但互联网不会因为你成熟就放过截图。', roastB: '经典退路。所有嘴硬大师都有这句免责声明。' },
  { q: '你更讨厌哪种球迷？', a: '赢球蜜', b: '职业黑子', roastA: '赢球蜜可怕在于他们永远有新家。', roastB: '黑子可怕在于他们输赢都能开会。' },
  { q: '你更像哪种人？', a: '数据党', b: '集锦党', roastA: '数据党最爱说“我不是黑”，然后贴三张表。', roastB: '集锦党最爱说“这人真强”，然后问他几号位。' },
  { q: '看到小字陷阱你会？', a: '点一下看看', b: '忍住不点', roastA: '你这种手就是互联网钓鱼最喜欢的手。', roastB: '不错，你至少有季后赛级别的自控力。' },
  { q: '长按主队自动夺冠，你觉得？', a: '太懂我了', b: '这不客观', roastA: '承认吧，你早就想这么填，只是缺个借口。', roastB: '客观？你点主队的时候眼神已经不客观了。' },
  { q: '如果朋友选你讨厌的队夺冠？', a: '立刻开喷', b: '表面尊重', roastA: '虎扑血脉觉醒。你不是聊天，你是在开庭。', roastB: '表面尊重，背地里截图发另一个群。' },
  { q: '你看总决赛更关心？', a: '谁赢冠军', b: '谁被打脸', roastA: '正常球迷。还有救。', roastB: '你不是看比赛，你是看大型网友清算现场。' },
  { q: '老詹今年还能不能打？', a: '还能控场', b: '该让位了', roastA: '会说话。你的账号暂时不会被紫金军团冲烂。', roastB: '你这句会被做成赛前动员视频。' },
  { q: '谁最像版本答案？', a: '约老师', b: '文班', roastA: '稳定，像用计算器打篮球。', roastB: '未来感拉满，就是地球服务器可能带不动。' },
  { q: '你最怕哪种赛后？', a: '主队输球', b: '自己预测全错', roastA: '主队输球还能怪裁判，预测全错只能怪自己。', roastB: '这才是 NBTI 恐怖点：它测的是嘴硬强度。' },
  { q: '你会把结果发朋友圈吗？', a: '必须发', b: '只发群里', roastA: '勇士。不是金州勇士，是社死勇士。', roastB: '群聊才是真正的季后赛客场。' },
  { q: '你愿意承认自己带滤镜吗？', a: '愿意', b: '我很客观', roastA: '有救。承认滤镜是成为正常球迷第一步。', roastB: '越说客观的人，主队滤镜通常越厚。' },
  { q: '你觉得冠军预测最重要的是？', a: '阵容健康', b: '玄学气质', roastA: '专业，但听起来像每年季后赛前的免责声明。', roastB: '玄学派上线。建议同时研究球衣颜色和月亮星座。' },
  { q: '如果湖人和你主队相遇？', a: '我选湖人', b: '我选主队', roastA: '懂事。副 GOAT 对你的历史地位表示认可。', roastB: '忠诚可嘉，但我会记住这张票。' },
  { q: '你会为错误预测找借口吗？', a: '会，伤病裁判赛程', b: '不会，我认', roastA: '借口三件套熟练度很高，建议入职评论区。', roastB: '少见。你这种人不适合互联网吵架。' },
  { q: '你更相信老将还是新星？', a: '老将经验', b: '新星冲击', roastA: '说得好，顺便尊重一下还在跑快攻的 41 岁国王。', roastB: '年轻人会飞，但有时候也会飞出界。' },
  { q: '最后一个问题：你觉得自己懂球吗？', a: '懂一点', b: '非常懂', roastA: '谦虚，至少还有被拯救的可能。', roastB: '完了，最危险的就是“非常懂球”的网友。' },
  { q: '你对老詹的历史地位怎么看？', a: '稳稳总统山', b: '还能再吵十年', roastA: '这句话很健康，我愿意给你一个快攻助攻。', roastB: '能吵十年也说明我还在你们生活里，这就是 legacy。' },
  { q: '你现在还想继续被审判吗？', a: '继续，我扛得住', b: '不了，我要逃', roastA: '好，精神属性不错，适合打抢七客场。', roastB: '逃跑也是战术，只是别说自己没破防。' },
];

const EXTRA_GOAT_QUESTIONS: JudgeQuestion[] = [
  { q: '老詹发一条“#WashedKing”，你怎么理解？', a: '这是季后赛预告片', b: '这是互联网冲浪', roastA: '懂。真正的王不用发赛程表，发 hashtag 就够了。', roastB: '肤浅，你只看到了推文，没看到背后的 411 工程。', scoreA: 8, scoreB: -6 },
  { q: '湖人罚球多，你会怎么发言？', a: '冲击篮筐应得的', b: '裁判队实锤', roastA: '成熟。你已经可以代班赛后发布会。', roastB: '这句一出，你在紫金群聊已经被挂城门了。', scoreA: 7, scoreB: -9 },
  { q: '布朗尼上场，你第一句？', a: '父子同台历史时刻', b: '流量安排罢了', roastA: '会说话。历史书边角料也是历史书。', roastB: '你这个嘴，比弱侧底角还空。', scoreA: 7, scoreB: -7 },
  { q: '有人说“抱团”，你怎么反击？', a: '那叫合理配置资源', b: '确实队友多', roastA: '总经理听了都想给你发工牌。', roastB: '你这不是客观，是把助攻传给黑子。', scoreA: 8, scoreB: -8 },
  { q: '老詹最后一攻传球，你会？', a: '篮球正确选择', b: '不敢投', roastA: '优秀。你知道篮球不是单挑综艺。', roastB: '你这判断像只看了慢放封面。', scoreA: 8, scoreB: -9 },
  { q: '湖人进总决赛，你朋友圈文案？', a: '尊重伟大，见证传奇', b: '这剧本太硬了', roastA: '稳。文案组已经把你加入候补名单。', roastB: '剧本硬不硬不知道，你嘴是真的硬。', scoreA: 9, scoreB: -7 },
  { q: '乔丹 vs 詹姆斯，你的安全回答？', a: '两个时代都伟大', b: '乔丹没得比', roastA: '聪明。你活过了评论区第一轮包夹。', roastB: '危险发言，常务副 GOAT 血压开始快攻。', scoreA: 6, scoreB: -10 },
  { q: '你会如何评价“411工程”？', a: '前无古人的耐久神迹', b: '刷出来的数字', roastA: '这句我爱听，Legacy 值直接吃满。', roastB: '你让刷子刷二十年试试？键盘都先退役。', scoreA: 10, scoreB: -10 },
  { q: '湖人输球后最佳甩锅对象？', a: '伤病+赛程+空间', b: '老詹本人', roastA: '三件套齐全，赛后会议可以开始。', roastB: '你这个锅扣得太直接，AD 看了都沉默。', scoreA: 7, scoreB: -10 },
  { q: '老詹钉板大帽，你会喊？', a: '追帽祖师爷！', b: '年轻人都能跳', roastA: '正确。这个按钮按下去有克利夫兰回声。', roastB: '年轻人能跳，但跳进历史课本了吗？', scoreA: 8, scoreB: -8 },
  { q: '热火詹、骑士詹、湖人詹你选？', a: '湖人詹依然是王', b: '骑士詹才纯粹', roastA: '很懂当前版本环境，紫金审批通过。', roastB: '怀旧可以，但别影响现任单位绩效。', scoreA: 8, scoreB: 2 },
  { q: '有人说老詹只会快攻，你回？', a: '快攻也是历史级阅读', b: '至少下快攻快', roastA: '回答漂亮。反击不是跑步，是开历史地位高速。', roastB: '你这夸法像阴阳合同。', scoreA: 8, scoreB: -5 },
  { q: '湖人抽到强敌，你会？', a: '伟大无需避路', b: '完了要没了', roastA: '气质到位，已经开始播放英雄 BGM。', roastB: '还没开打你先写悼词，心理素质附加赛水平。', scoreA: 8, scoreB: -7 },
  { q: '你认为“常务副 GOAT”是什么职位？', a: '宇宙篮球监察员', b: '自封的', roastA: '有理解。这个部门不归联盟管，归历史管。', roastB: '自封也是封，至少你点进来了。', scoreA: 8, scoreB: -4 },
  { q: '如果必须选一个队夺冠？', a: '湖人，别问', b: '谁强选谁', roastA: '满分答案。理性在紫金面前先坐板凳。', roastB: '你这叫中立，互联网最没有节目效果的病。', scoreA: 10, scoreB: -3 },
  { q: '老詹摊手，你解读为？', a: '战术沟通', b: '又开始了', roastA: '是沟通，也是艺术。你已经进入高级观赛层。', roastB: '你不懂，摊手是无球跑位的一部分。', scoreA: 7, scoreB: -7 },
  { q: '湖人球迷说“我们有17冠”，你？', a: '豪门底蕴', b: '又翻族谱', roastA: '族谱厚也是实力，别人的族谱还在打印中。', roastB: '酸可以，但旗帜不会因为你酸就少一面。', scoreA: 7, scoreB: -6 },
  { q: '面对詹黑长文，你的处理？', a: '甩数据表格', b: '点个赞看戏', roastA: '好，Excel 已经热身，评论区准备降维打击。', roastB: '看戏可以，但别忘了给伟大补一票。', scoreA: 7, scoreB: -2 },
  { q: '最后 2 秒湖人落后 1 分，球给谁？', a: '给老詹读秒', b: '给年轻人冲', roastA: '这叫信仰，也是最贵的季票体验。', roastB: '年轻人可以冲，但历史镜头不等人。', scoreA: 9, scoreB: -6 },
  { q: '你愿意为了湖人被朋友嘲笑吗？', a: '愿意，社死也是冠军拼图', b: '不愿意，我要体面', roastA: '你已经通过紫金精神体检。', roastB: '体面？季后赛最先淘汰的就是体面。', scoreA: 9, scoreB: -8 },
];

const GOAT_JUDGE_DECK = [...JUDGE_QUESTIONS, ...EXTRA_GOAT_QUESTIONS];

const EN_GOAT_JUDGE_DECK: JudgeQuestion[] = [
  { q: 'The Lakers are down 15. What is your first thought?', a: 'LeBron is about to control the game', b: 'Maybe it is retirement time', roastA: 'Good. The fourth quarter is where the autobiography starts writing itself.', roastB: 'Screenshot saved. The purple-and-gold group chat is currently stretching.', scoreA: 8, scoreB: -9 },
  { q: 'If the Lakers win, what is the correct post?', a: 'Respect greatness', b: 'Refs cooked that one', roastA: 'Correct. Your legacy clearance remains active.', roastB: 'Dangerous angle. Your mentions are about to become a Game 7 road crowd.', scoreA: 9, scoreB: -9 },
  { q: 'If the Lakers lose, what is the official explanation?', a: 'Injuries and spacing ruined it', b: 'LeBron is just old', roastA: 'Veteran answer. You can already sit at the podium.', roastB: 'Say that louder and the legacy committee will send a strongly worded reel.', scoreA: 7, scoreB: -10 },
  { q: 'LeBron passes on the final possession. Your take?', a: 'Correct basketball play', b: 'Afraid to shoot', roastA: 'Excellent. Basketball is not a one-on-one YouTube short.', roastB: 'That take smells like you only watched the thumbnail.', scoreA: 9, scoreB: -10 },
  { q: 'Someone yells “superteam merchant.” What do you say?', a: 'Smart resource allocation', b: 'Yeah, he needed help', roastA: 'Beautiful. Even a front office intern would salute that spin.', roastB: 'You just threw an outlet pass directly to the haters.', scoreA: 8, scoreB: -8 },
  { q: 'How do you explain the 40K-10K-10K club?', a: 'Unmatched durability and greatness', b: 'Empty stat padding', roastA: 'Legacy department standing ovation. Please collect your purple stamp.', roastB: 'If stat padding was easy, your favorite player would have padded harder.', scoreA: 10, scoreB: -10 },
  { q: 'Where do you place LeBron all-time?', a: 'Firmly on Mount Rushmore', b: 'We can argue ten more years', roastA: 'Healthy answer. I will grant you one transition assist.', roastB: 'Arguing for ten more years still means I live rent-free. That is legacy.', scoreA: 8, scoreB: 2 },
  { q: 'Bronny checks in. First reaction?', a: 'Historic father-son moment', b: 'Marketing minutes', roastA: 'Correct. Even the footnote gets a frame in the documentary.', roastB: 'Your mouth is more open than the weak-side corner.', scoreA: 7, scoreB: -7 },
  { q: 'The Lakers shoot more free throws. Your defense?', a: 'Rim pressure earns whistles', b: 'Refball confirmed', roastA: 'Mature. You have mastered the official Lakers press note.', roastB: 'This is how people get cooked before halftime.', scoreA: 7, scoreB: -9 },
  { q: 'LeBron posts “#WashedKing.” What does it mean?', a: 'Playoff trailer just dropped', b: 'Old man internet behavior', roastA: 'Exactly. Kings do not post schedules; they post warnings.', roastB: 'You saw the hashtag but missed the 411 engineering underneath.', scoreA: 8, scoreB: -6 },
  { q: 'Heat LeBron, Cavs LeBron, Lakers LeBron?', a: 'Lakers LeBron is still the King', b: 'Cavs LeBron was the pure one', roastA: 'Smart current-patch answer. Purple-and-gold HR approves.', roastB: 'Nostalgia is allowed, just do not disrespect the current employer.', scoreA: 8, scoreB: 2 },
  { q: 'A chase-down block happens. What do you shout?', a: 'Still the chase-down professor', b: 'Young guys can jump too', roastA: 'Correct. That button echoes all the way back to Cleveland.', roastB: 'Young guys can jump. Have they jumped into history books?', scoreA: 8, scoreB: -8 },
  { q: 'Lakers meet your favorite team. Who advances?', a: 'Lakers, do not ask', b: 'My team, obviously', roastA: 'Wise. The #2 GOAT recognizes your survival instincts.', roastB: 'Loyalty noted. So is the betrayal.', scoreA: 10, scoreB: -6 },
  { q: 'Lakers draw a brutal matchup. Your mood?', a: 'Greatness does not duck smoke', b: 'It is over', roastA: 'That is the tone. Cue heroic slow-motion tunnel footage.', roastB: 'Writing the obituary before tip-off is play-in mentality.', scoreA: 8, scoreB: -7 },
  { q: 'LeBron complains with both hands up. Translation?', a: 'Advanced tactical communication', b: 'Here we go again', roastA: 'Correct. The hand raise is part of the offensive package.', roastB: 'You do not understand. Complaining is off-ball movement.', scoreA: 7, scoreB: -7 },
  { q: 'What is the safest answer to Jordan vs LeBron?', a: 'Two eras, both great', b: 'Jordan clears, no debate', roastA: 'Smart. You survived the first comment-section trap.', roastB: 'Risky. The #2 GOAT blood pressure just started a fast break.', scoreA: 6, scoreB: -10 },
  { q: 'What is a “the #2 GOAT” anyway?', a: 'Cosmic basketball inspector', b: 'Self-appointed nonsense', roastA: 'You understand the department. It reports to history, not the league.', roastB: 'Self-appointed still means appointed. Also, you clicked in.', scoreA: 8, scoreB: -4 },
  { q: 'You must pick one champion right now.', a: 'Lakers. Next question.', b: 'Whoever is strongest', roastA: 'Perfect. Objectivity can sit on the bench.', roastB: 'Neutrality is the disease with the least content value.', scoreA: 10, scoreB: -3 },
  { q: 'A Lakers fan says “we have 17 banners.” You reply?', a: 'That is franchise gravity', b: 'Stop reading the family tree', roastA: 'A thick family tree is still a family tree. Some teams are printing theirs.', roastB: 'You can be salty, but banners do not shrink because of salt.', scoreA: 7, scoreB: -6 },
  { q: 'A LeBron hater posts a 900-word thread.', a: 'Drop the spreadsheet', b: 'Like it and watch chaos', roastA: 'Good. Excel is warmed up for a full-court press.', roastB: 'Watching is fine, but at least cast one vote for greatness.', scoreA: 7, scoreB: -2 },
  { q: 'Two seconds left, Lakers down one. Ball goes to?', a: 'LeBron, read the floor', b: 'Let a young guy attack', roastA: 'That is faith. Also the most expensive ticket experience.', roastB: 'Young legs run fast. Historic cameras wait for no one.', scoreA: 9, scoreB: -6 },
  { q: 'Would you be mocked by friends for the Lakers?', a: 'Yes, public shame is a title piece', b: 'No, I want dignity', roastA: 'You passed the purple-and-gold physical.', roastB: 'Dignity is usually the first thing eliminated in the playoffs.', scoreA: 9, scoreB: -8 },
  { q: 'Round 1 prediction philosophy?', a: 'Higher seed handles business', b: 'Give me chaos and upsets', roastA: 'Stable, but your bracket smells like an official ESPN template.', roastB: 'You are not predicting. You are feeding the group chat.', scoreA: 3, scoreB: -1 },
  { q: 'What do you trust more?', a: 'Data model', b: 'Vibes and jersey colors', roastA: 'Excel is strong, but it cannot guard Jokic pretending to be bored.', roastB: 'Vibes are fine. Calling it analysis is the problem.', scoreA: 4, scoreB: -3 },
  { q: 'You see Wembanyama. First take?', a: 'The future belongs to him', b: 'Too skinny, bulk first', roastA: 'You have connected to the San Antonio alien help desk.', roastB: 'Telling an alien to bulk is very brave of Earth.', scoreA: 4, scoreB: -4 },
  { q: 'Harden in a huge playoff game. Pick one.', a: 'Believe in redemption', b: 'Backup the comments first', roastA: 'Brave. This answer may become a memorial screenshot.', roastB: 'Rational, but lacking romance. Harden fans call that betrayal.', scoreA: 3, scoreB: 1 },
  { q: 'When Jokic has the ball, what do you see?', a: 'Basketball intelligence', b: 'A man clocking into work', roastA: 'Correct. He is playing chess while looking like he wants lunch.', roastB: 'Also correct. Terrifyingly, he wins MVP while on shift.', scoreA: 4, scoreB: 2 },
  { q: 'What scares you most about Celtics fans?', a: 'Too many banners', b: 'Too much superiority', roastA: 'They are not watching basketball. They are auditing inheritance.', roastB: 'Boston air contains trace amounts of “we have history.”', scoreA: 1, scoreB: 1 },
  { q: 'The Knicks win one game. What happens?', a: 'Dynasty documentary begins', b: 'Everyone should calm down', roastA: 'New York media already ordered a ten-part series.', roastB: 'Madison Square Garden heard “calm” and called security.', scoreA: -1, scoreB: 2 },
  { q: 'Rockets with KD. Your take?', a: 'Title window is open', b: 'Check if his luggage is unpacked', roastA: 'Houston optimism: launch first, explain orbit later.', roastB: 'Cautious. KD luggage has playoff experience too.', scoreA: 2, scoreB: 1 },
  { q: 'Thunder win the title. Your post?', a: 'I saw it early', b: 'Is it too late to jump on?', roastA: 'Classic hindsight investor. SGA hit the moon and you claim floor seats.', roastB: 'Not too late, but you owe three years of Thunder fan tax.', scoreA: -2, scoreB: -1 },
  { q: 'Why are you watching the Timberwolves?', a: 'Defensive rotations', b: 'Anthony Edwards detonations', roastA: 'You tried to sound serious. Your eyes betrayed you.', roastB: 'Honest. You came for the slow-motion dunk package.', scoreA: 2, scoreB: 1 },
  { q: 'Phoenix’s biggest selling point?', a: 'Star power', b: 'Camera-friendly aesthetics', roastA: 'Sounds professional. You still want the sunset filter.', roastB: 'Pretty basketball is basketball. Defense may disagree.', scoreA: 1, scoreB: -1 },
  { q: 'Pistons title run?', a: 'Not impossible', b: 'Like a repair shop flying a spaceship', roastA: 'That faith is industrial grade Detroit steel.', roastB: 'Accurate metaphor. The problem is you still bought a ticket.', scoreA: 2, scoreB: 1 },
  { q: 'Magic title explanation?', a: 'Young talent exploded', b: 'Actual magic', roastA: 'That sounds like a scout report you barely believe.', roastB: 'Orlando winning by magic is legally acceptable.', scoreA: 2, scoreB: 1 },
  { q: 'What worries you about the 76ers?', a: 'Health', b: 'The comment section detonating', roastA: 'Traditional concern. Like paying annual playoff taxes.', roastB: 'Philly comments do not need a game to lead by twenty.', scoreA: 1, scoreB: 1 },
  { q: 'Hawks upset someone. First comment?', a: 'Trae is Eastern Curry', b: 'Trolls clocked in', roastA: 'This meme subscription has renewed for year five.', roastB: 'Correct. Hawks wins are mostly office hours for trolls.', scoreA: -1, scoreB: 2 },
  { q: 'Do you believe in a Raptors title?', a: 'The North has a chance', b: 'Canada is too cold a pick', roastA: 'Stable take, like someone who just shoveled snow.', roastB: 'Cold take, literally. Even the trending page needs a jacket.', scoreA: 1, scoreB: 0 },
  { q: 'Why did you fill this bracket?', a: 'Serious prediction', b: 'Group chat bait', roastA: 'Fine, but every wrong pick becomes courtroom evidence.', roastB: 'Honest. You understand the product better than investors.', scoreA: 1, scoreB: 3 },
  { q: 'After getting exposed, you will...', a: 'Admit I was wrong', b: 'Say it was just for fun', roastA: 'Mature. The internet will screenshot you anyway.', roastB: 'Classic escape hatch. Every professional yapper owns it.', scoreA: 3, scoreB: -2 },
  { q: 'Which fan type annoys you more?', a: 'Bandwagon fans', b: 'Professional haters', roastA: 'Bandwagons are scary because they always have a new address.', roastB: 'Haters are scary because wins and losses both fuel meetings.', scoreA: 1, scoreB: 1 },
  { q: 'Which one are you closer to?', a: 'Data nerd', b: 'Highlight merchant', roastA: 'Data nerds love saying “not hating” before posting three charts.', roastB: 'Highlight merchants say “he is elite” then ask what position he plays.', scoreA: 2, scoreB: -2 },
  { q: 'Tiny trap button appears. You...', a: 'Tap it for science', b: 'Resist temptation', roastA: 'Your finger is exactly why internet traps work.', roastB: 'Impressive. That is playoff-level self-control.', scoreA: -6, scoreB: 5 },
  { q: 'Long-press your team to auto-title?', a: 'The app understands me', b: 'That is not objective', roastA: 'Admit it. You wanted to do this before the feature existed.', roastB: 'Objective? Your eyes stopped being objective at tip-off.', scoreA: 3, scoreB: -1 },
  { q: 'A friend picks your hated team.', a: 'Immediately start a trial', b: 'Pretend to respect it', roastA: 'Forum bloodline awakened. You are not chatting; you are prosecuting.', roastB: 'Public respect, private screenshot. Classic.', scoreA: -2, scoreB: 1 },
  { q: 'What matters more in the Finals?', a: 'Who wins', b: 'Who gets exposed', roastA: 'Normal fan behavior. There may be hope.', roastB: 'You are not watching basketball. You are watching public accounting.', scoreA: 2, scoreB: -2 },
  { q: 'Can LeBron still play this year?', a: 'He can still control games', b: 'Time to hand it over', roastA: 'Good answer. Your account survives purple-and-gold inspection.', roastB: 'That quote is becoming pregame motivation footage.', scoreA: 8, scoreB: -8 },
  { q: 'Who looks like the patch-note meta?', a: 'Jokic', b: 'Wemby', roastA: 'Stable. Like playing basketball with a calculator.', roastB: 'Future maxed out. Earth servers may lag.', scoreA: 2, scoreB: 2 },
  { q: 'What is the real fear here?', a: 'My team losing', b: 'My bracket being totally wrong', roastA: 'A team loss can blame refs. A wrong bracket blames you.', roastB: 'Exactly. NBTI measures your excuse stamina.', scoreA: 1, scoreB: 2 },
  { q: 'Will you share the result?', a: 'Absolutely', b: 'Only in group chat', roastA: 'Warrior. Not Golden State—public-shame warrior.', roastB: 'Group chat is the true playoff road environment.', scoreA: 3, scoreB: 2 },
  { q: 'Can you admit you have bias?', a: 'Yes', b: 'I am objective', roastA: 'There is hope. Admitting the filter is step one.', roastB: 'The more “objective” someone says, the thicker the team filter.', scoreA: 4, scoreB: -5 },
  { q: 'Most important title predictor?', a: 'Health', b: 'Mystical aura', roastA: 'Professional, but it sounds like the annual playoff disclaimer.', roastB: 'Astrology bracket unlocked. Study jersey colors and moon phases.', scoreA: 2, scoreB: -1 },
];

function GalleryOverlay({ language, unlockedIds, onClose }: { language: Language; unlockedIds: string[]; onClose: () => void }) {
  const [selected, setSelected] = useState<PersonalityArtAsset | null>(null);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] overflow-hidden bg-black/90 backdrop-blur-md">
      <div className={`h-full p-4 transition ${selected ? 'pointer-events-none touch-none overflow-hidden' : 'overflow-y-auto'}`}>
      <div className="mx-auto max-w-6xl py-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <div className="font-lexend text-xs font-black uppercase tracking-[0.35em] text-orange-400">NBTI Collection</div>
            <h2 className="font-lexend text-4xl font-black italic text-white">{t(language, 'galleryTitle')}</h2>
            <p className="mt-2 text-sm text-zinc-400">{t(language, 'unlocked')} {unlockedIds.length}/{GALLERY_ITEMS.length}. {effectiveLanguage(language) === 'en' ? 'Locked cards stay gray until you earn them.' : '没拿到证书前只配看剪影。'}</p>
          </div>
          <button onClick={onClose} className="neo-border bg-orange-500 px-4 py-3 font-lexend text-xs font-black text-black">{t(language, 'close')}</button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {GALLERY_ITEMS.map(item => {
            const unlocked = unlockedIds.includes(item.personalityId);
            return (
            <button key={item.personalityId} disabled={!unlocked} onClick={() => setSelected(item)} className={`neo-border p-2 text-center text-zinc-950 shadow-[4px_4px_0_0_#ce1141] transition ${unlocked ? 'bg-[#f8f1df] hover:-translate-y-1' : 'cursor-not-allowed bg-zinc-800 text-zinc-500 shadow-none'}`}>
              <div className="relative aspect-square overflow-hidden rounded bg-white/90">
                <img src={item.publicPath} alt={item.player} className={`h-full w-full object-contain ${unlocked ? '' : 'scale-95 grayscale opacity-25 brightness-50'}`} />
                {!unlocked && <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/35 font-lexend text-white"><Lock size={28} /><span className="text-xs font-black">{t(language, 'locked')}</span></div>}
              </div>
              <div className="mt-2 truncate font-lexend text-xs font-black">{unlocked ? getGalleryCode(item.personalityId) : '???'}</div>
              <div className="truncate text-[10px] font-bold text-zinc-600">{unlocked ? item.player : t(language, 'lockedHint')}</div>
            </button>
          );})}
        </div>
      </div>
      </div>

      <AnimatePresence>
        {selected && <GalleryReportCard language={language} item={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </motion.div>
  );
}

function JudgePage({ language, onBack, playSound, onUnlockReward }: { language: Language; onBack: () => void; playSound: ReturnType<typeof useSoundEffects>['playSound']; onUnlockReward: () => PersonalityArtAsset | null }) {
  const isEnglish = effectiveLanguage(language) === 'en';
  const questions = useMemo(() => shuffleQuestions(isEnglish ? EN_GOAT_JUDGE_DECK : GOAT_JUDGE_DECK), [isEnglish]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [goatValue, setGoatValue] = useState(50);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [started, setStarted] = useState(() => typeof window === 'undefined' ? false : window.localStorage.getItem('nbti-goat-quick-intro') === 'seen');
  const [status, setStatus] = useState<'playing' | 'lost' | 'won'>('playing');
  const [hitEffect, setHitEffect] = useState<'good' | 'bad' | 'timeout' | null>(null);
  const [reward, setReward] = useState<PersonalityArtAsset | null>(null);
  const [roast, setRoast] = useState(isEnglish ? 'Five seconds. No essays. Impress me before the shot clock laughs at you.' : '五秒一题，别写小作文。答到我爱听的话，不然计时器会替我打你脸。');
  const [introOpen, setIntroOpen] = useState(() => typeof window === 'undefined' ? true : window.localStorage.getItem('nbti-goat-quick-intro') !== 'seen');
  const question = questions[questionIndex % questions.length];
  const answerOptions = useMemo(() => {
    const options = [
      { key: 'a' as const, label: question.a, roast: question.roastA, delta: scoreForAnswer(question, 'a') },
      { key: 'b' as const, label: question.b, roast: question.roastB, delta: scoreForAnswer(question, 'b') },
    ];
    return Math.random() > 0.5 ? options : [...options].reverse();
  }, [question]);
  const answerButtonColors = ['bg-purple-700 text-white hover:bg-purple-600', 'bg-yellow-300 text-zinc-950 hover:bg-yellow-200'];

  const taunts = isEnglish ? [
    'Too slow. Even my chasedown block got there faster.',
    'Shot clock violation. Legacy committee unimpressed.',
    'You froze harder than a road team in Boston.',
    'Five seconds and that was the best you had?',
    'That answer had negative spacing.'
  ] : [
    '太慢了，我追帽都比你脑子快。',
    '24秒违例级别沉默，历史地位委员会不予通过。',
    '你这反应像客场抢七突然断网。',
    '五秒都答不上来？评论区已经准备截图了。',
    '这回答空间感为负，建议下放替补席。'
  ];

  const praise = isEnglish ? [
    'Fine. You are not completely unserious.',
    'That one had legacy seasoning. I respect it.',
    'Good answer. You may survive Lakers Twitter for one more round.',
    'You are learning. The purple-and-gold propaganda is working.'
  ] : [
    '行，你还不算完全没救。',
    '这句有 legacy 味，我认可。',
    '会说话，紫金评论区暂时放你一马。',
    '你在进步，湖人宣传片没白看。'
  ];

  const loseLines = isEnglish ? [
    'Pack it up. You got cooked by a five-second quiz.',
    'That was not a collapse. That was a full documentary.',
    'Your GOAT value hit zero faster than a bad trade rumor.'
  ] : [
    '收拾东西吧，你被五秒题打穿了。',
    '这不是崩盘，这是上下集纪录片。',
    '你的 GOAT 值掉得比交易流言还快。'
  ];

  const winLines = isEnglish ? [
    'Fine. I admit it. You understand the assignment.',
    'You survived the court. I am not saying GOAT, but I am nodding.',
    'The legacy department has reluctantly approved your file.'
  ] : [
    '行，我承认，你有点东西。',
    '你通过审判了。我不说你是 GOAT，但我点头了。',
    '历史地位办公室勉强给你盖章。'
  ];

  const startGame = () => {
    setIntroOpen(false);
    setStarted(true);
    if (typeof window !== 'undefined') window.localStorage.setItem('nbti-goat-quick-intro', 'seen');
  };

  const restartGame = () => {
    setQuestionIndex(0);
    setGoatValue(50);
    setScore(0);
    setStreak(0);
    setSecondsLeft(5);
    setStatus('playing');
    setHitEffect(null);
    setReward(null);
    setStarted(true);
    setIntroOpen(false);
    setRoast(isEnglish ? 'Run it back. Five seconds. No hiding behind analysis.' : '再来。五秒一题，别躲在“理性分析”后面。');
  };

  const applyDelta = (delta: number, nextRoast: string, timeout = false) => {
    if (status !== 'playing' || !started || introOpen) return;
    const nextValue = Math.max(0, Math.min(100, goatValue + delta));
    setGoatValue(nextValue);
    setScore(value => value + delta);
    setStreak(value => delta > 0 ? value + 1 : 0);
    setHitEffect(delta > 0 ? 'good' : timeout ? 'timeout' : 'bad');
    setRoast(`${nextRoast} ${t(language, 'goatValue')} ${delta >= 0 ? `+${delta}` : delta}.`);
    playSound(delta > 0 ? 'goat' : timeout ? 'sadTrombone' : 'bruh');
    window.setTimeout(() => setHitEffect(null), 560);

    if (nextValue <= 0) {
      setStatus('lost');
      setRoast(loseLines[Math.floor(Math.random() * loseLines.length)]);
      playSound('thunder');
      return;
    }

    if (nextValue >= 100) {
      const rewardCard = onUnlockReward();
      setReward(rewardCard);
      setStatus('won');
      setRoast(`${winLines[Math.floor(Math.random() * winLines.length)]}${rewardCard ? ` ${t(language, 'rewardUnlocked')}: ${getGalleryCode(rewardCard.personalityId)}.` : ''}`);
      playSound('fanfare');
      return;
    }

    setQuestionIndex(index => (index + 1) % questions.length);
    setSecondsLeft(5);
  };

  const answer = (nextRoast: string, delta: number) => applyDelta(delta || 0, nextRoast);
  const timeoutPenalty = () => applyDelta(-15, taunts[Math.floor(Math.random() * taunts.length)], true);

  useEffect(() => {
    if (!started || introOpen || status !== 'playing') return;
    setSecondsLeft(5);
  }, [questionIndex, started, introOpen, status]);

  useEffect(() => {
    if (!started || introOpen || status !== 'playing') return;
    const timer = window.setInterval(() => {
      setSecondsLeft(value => {
        if (value <= 1) {
          window.clearInterval(timer);
          window.setTimeout(timeoutPenalty, 0);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [questionIndex, started, introOpen, status, goatValue]);

  const grade = isEnglish
    ? goatValue >= 85 ? 'Certified Laker Nepo Baby' : goatValue >= 65 ? 'Respectful Glazer' : goatValue >= 40 ? 'Swing Voter' : goatValue >= 20 ? 'Possible Hater' : 'Hater In Full Caps'
    : goatValue >= 85 ? '紫金亲儿子' : goatValue >= 65 ? '懂事球迷' : goatValue >= 40 ? '摇摆路人' : goatValue >= 20 ? '疑似詹黑' : '黑子已上强度';
  const clockColor = secondsLeft <= 2 ? 'bg-red-600 text-white' : secondsLeft <= 3 ? 'bg-yellow-300 text-black' : 'bg-emerald-400 text-black';
  const answerShakeClass = !started || introOpen || status !== 'playing'
    ? ''
    : secondsLeft <= 0
      ? 'answer-shake-flatline'
      : secondsLeft <= 1
        ? 'answer-shake-hard'
        : secondsLeft <= 2
          ? 'answer-shake-medium'
          : secondsLeft <= 3
            ? 'answer-shake-soft'
            : '';

  return (
    <main className="fixed inset-0 z-[120] overflow-hidden bg-[#131313] p-2 md:p-4">
      <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className={`relative flex h-full flex-col overflow-hidden rounded-2xl border-4 border-zinc-950 bg-[#f8f1df] p-2 text-zinc-950 shadow-[6px_6px_0_0_#ce1141] md:rounded-[2rem] md:p-6 md:shadow-[10px_10px_0_0_#ce1141] ${hitEffect === 'bad' || hitEffect === 'timeout' ? 'animate-shake' : ''}`}>
        {hitEffect === 'good' && <div className="pointer-events-none absolute inset-0 z-10 bg-yellow-300/25" />}
        {(hitEffect === 'bad' || hitEffect === 'timeout') && <div className="pointer-events-none absolute inset-0 z-10 bg-red-600/25" />}

        <div className="mb-2 grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 md:mb-4 md:flex md:justify-between md:gap-3">
          <button onClick={onBack} className="neo-border bg-zinc-950 px-2 py-2 font-lexend text-[10px] font-black text-white hover:bg-orange-500 hover:text-black md:px-4 md:py-3 md:text-xs">{t(language, 'backPredict')}</button>
          <div className={`neo-border px-3 py-2 text-center font-lexend text-2xl font-black md:px-5 md:py-3 md:text-3xl ${clockColor}`}>{secondsLeft}s</div>
          <button onClick={restartGame} className="neo-border bg-white px-2 py-2 font-lexend text-[10px] font-black text-black hover:bg-yellow-300 md:px-4 md:py-3 md:text-xs">{t(language, 'playAgain')}</button>
        </div>

        <div className="grid min-h-0 flex-1 grid-rows-[34dvh_1fr] gap-2 md:grid-cols-[260px_1fr] md:grid-rows-1 md:gap-4">
          <div className="relative min-h-0 overflow-hidden rounded-xl bg-gradient-to-b from-zinc-950 to-zinc-800 p-2 md:min-h-[330px] md:rounded-[1.5rem] md:p-4">
            <img src="/assets/personality/nbti-npc-deputy-goat-lebron.png" alt={t(language, 'deputyGoat')} className="absolute -bottom-7 left-1/2 h-[40dvh] -translate-x-1/2 object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,0.55)] md:-bottom-4 md:h-[390px]" />
            <div className="absolute left-2 top-2 rounded-full bg-yellow-300 px-2 py-1 font-lexend text-[9px] font-black text-black md:left-4 md:top-4 md:px-3 md:text-[10px]">{t(language, 'deputyGoatCourt')}</div>
          </div>

          <div className="flex min-h-0 flex-col overflow-hidden">
            <div className="shrink-0 rounded-lg border-3 border-zinc-950 bg-white p-2 shadow-[3px_3px_0_0_#111] md:rounded-xl md:border-4 md:p-3 md:shadow-[4px_4px_0_0_#111]">
              <div className="mb-2 flex items-center justify-between gap-3 font-lexend text-xs font-black">
                <span>{t(language, 'goatValue')}：{goatValue}/100 · {grade}</span>
                <span>{t(language, 'score')} {score >= 0 ? '+' : ''}{score} · {t(language, 'streak')} {streak}</span>
              </div>
              <div className="h-5 overflow-hidden rounded-full border-2 border-zinc-950 bg-zinc-200">
                <motion.div animate={{ width: `${goatValue}%` }} className="h-full bg-gradient-to-r from-red-600 via-yellow-300 to-purple-600" />
              </div>
            </div>

            <div className="mt-2 line-clamp-2 shrink-0 rounded border-2 border-zinc-950 bg-yellow-100 p-2 text-xs font-black leading-5 shadow-[3px_3px_0_0_#111] md:mt-4 md:p-3 md:text-sm md:leading-6">“{roast}”</div>

            <div className="mt-2 flex min-h-0 flex-1 flex-col justify-center text-center md:mt-5">
              {status === 'playing' ? (
                <>
                  <div className="font-lexend text-xs font-black uppercase tracking-[0.35em] text-red-600">{t(language, 'judgeRoom')}</div>
                  <p className="mt-2 line-clamp-3 text-xl font-black leading-tight md:mt-3 md:text-5xl">{question.q}</p>
                </>
              ) : (
                <>
                  <div className="font-lexend text-xs font-black uppercase tracking-[0.35em] text-red-600">{status === 'won' ? t(language, 'victory') : t(language, 'gameOver')}</div>
                  <p className="mt-2 line-clamp-4 text-xl font-black leading-tight md:mt-3 md:text-5xl">{roast}</p>
                  {reward && <p className="mt-3 font-lexend text-lg font-black text-purple-700">{t(language, 'rewardUnlocked')}: {getGalleryCode(reward.personalityId)}</p>}
                </>
              )}
            </div>
          </div>
        </div>

        {status === 'playing' && (
          <div className="mt-2 grid shrink-0 grid-cols-2 gap-2 md:mt-5 md:gap-4">
            {answerOptions.map((option, index) => (
              <button key={option.key} disabled={!started || introOpen} onClick={() => answer(option.roast, option.delta)} className={`neo-border min-h-22 p-3 text-left font-lexend text-base font-black leading-tight transition hover:-translate-y-1 disabled:opacity-40 md:min-h-48 md:p-5 md:text-2xl ${answerButtonColors[index]} ${answerShakeClass}`}>
                {index === 0 ? 'A' : 'B'}. {option.label}
              </button>
            ))}
          </div>
        )}

        <AnimatePresence>
          {introOpen && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-30 grid place-items-center bg-black/80 p-4 backdrop-blur-sm">
              <motion.div initial={{ scale: 0.94, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ opacity: 0 }} className="neo-border neo-shadow-orange max-w-xl bg-[#f8f1df] p-6 text-zinc-950">
                <div className="font-lexend text-xs font-black uppercase tracking-[0.3em] text-red-600">{t(language, 'deputyGoatCourt')}</div>
                <h2 className="mt-2 font-lexend text-4xl font-black italic">{t(language, 'quickIntroTitle')}</h2>
                <p className="mt-4 text-sm font-black leading-7 text-zinc-700">{t(language, 'quickIntroBody')}</p>
                <button onClick={startGame} className="neo-border mt-5 w-full bg-orange-500 px-5 py-4 font-lexend text-sm font-black text-black hover:bg-yellow-300">{t(language, 'quickIntroStart')}</button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </main>
  );
}
function GalleryReportCard({ language, item, onClose }: { language: Language; item: PersonalityArtAsset; onClose: () => void }) {
  const code = getGalleryCode(item.personalityId);
  const isHidden = !item.personalityId.startsWith('BASE_');
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[160] grid place-items-center overflow-hidden bg-black/80 p-4 backdrop-blur-sm" onWheel={event => event.stopPropagation()} onTouchMove={event => event.stopPropagation()}>
      <motion.div initial={{ y: 26, scale: 0.95 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }} className="neo-border neo-shadow-orange relative max-h-[88dvh] w-full max-w-[390px] overflow-hidden bg-[#f8f1df] p-4 text-zinc-950">
        <button onClick={onClose} className="absolute right-3 top-3 rounded bg-zinc-950 px-3 py-1 font-lexend text-xs font-black text-white">{t(language, 'close')}</button>
        <div className="font-lexend text-[10px] font-black uppercase tracking-[0.3em] text-red-600">Unlocked Report</div>
        <h3 className="mt-1 font-lexend text-4xl font-black italic">{code}</h3>
        <div className="mt-2 rounded-full bg-zinc-950 px-3 py-1 text-center font-lexend text-[10px] font-black text-orange-300">{isHidden ? t(language, 'hiddenType') : t(language, 'baseType')} · {item.team}</div>
        <div className="my-3 aspect-square max-h-[42dvh] overflow-hidden rounded-2xl border-4 border-zinc-950 bg-white shadow-[5px_5px_0_0_#111]">
          <img src={item.publicPath} alt={item.player} className="h-full w-full object-contain" />
        </div>
        <p className="text-lg font-black leading-7">{item.player}</p>
        <p className="mt-2 text-sm font-bold leading-6 text-zinc-700">{getGalleryRoast(item.personalityId, item.team, language)}</p>
        <div className="mt-4 rounded border-2 border-dashed border-zinc-950 bg-yellow-100 p-3 text-xs font-black leading-5">
          {effectiveLanguage(language) === 'en' ? 'The #2 GOAT note: you unlocked this, which means you survived at least one public roasting. Keep grinding; do not let the collection look like an empty bench.' : '老詹批注：这张你已经解锁了，说明你至少完成过一次社死。继续刷，别让图鉴墙像湖人替补席一样空。'}
        </div>
      </motion.div>
    </motion.div>
  );
}

function getGalleryCode(personalityId: string) {
  const hiddenCodes: Record<string, string> = {
    HIDDEN_LAKERS_GOAT: 'GOAT',
    HIDDEN_ULTRA_LOYAL: 'LOYAL',
    HIDDEN_PISTON_BELIEVER: 'DET?',
    HIDDEN_BRACKET_ROBOT: 'BOT',
    HIDDEN_HARDEN_REDEMPTION: 'BEARD',
    HIDDEN_WEMBY_ALIEN: 'ALIEN',
    HIDDEN_CHAOS_BRACKET: 'CHAOS',
    GIANNIS_RAGE: 'FREAK',
  };
  if (personalityId.startsWith('BASE_')) return personalityId.replace('BASE_', '');
  return hiddenCodes[personalityId] || personalityId;
}

function getGalleryRoast(personalityId: string, team: string, language: Language) {
  if (effectiveLanguage(language) === 'en') {
    const code = getGalleryCode(personalityId);
    if (personalityId === 'HIDDEN_LAKERS_GOAT') return 'This is not a Lakers pick. This is an annual performance review for the #2 GOAT.';
    if (personalityId === 'HIDDEN_ULTRA_LOYAL') return 'Long-pressing your team to the title is not prediction. It is digital incense.';
    if (personalityId === 'HIDDEN_BRACKET_ROBOT') return 'All high seeds. Correct like a manual, boring like a postgame quote.';
    if (personalityId === 'HIDDEN_CHAOS_BRACKET') return 'Your bracket looks stepped on by a cat, which means the group chat will love it.';
    return `${code} archived: you unlocked the ${team} route. Screenshot it and wait for the first friend to melt down.`;
  }
  const code = getGalleryCode(personalityId);
  if (personalityId === 'HIDDEN_LAKERS_GOAT') return '你不是选湖人，你是在给常务副 GOAT 写年度述职报告。';
  if (personalityId === 'HIDDEN_ULTRA_LOYAL') return '长按主队一路到冠军，这不是预测，是给主队烧电子香。';
  if (personalityId === 'HIDDEN_BRACKET_ROBOT') return '高种子全选，正确得像说明书，无聊得像赛后采访。';
  if (personalityId === 'HIDDEN_CHAOS_BRACKET') return '你的 bracket 像被猫踩过，但群聊最需要的就是这种精神污染。';
  return `${code} 图鉴已归档：你把 ${team} 这条线打出来了，系统建议截图发群，等第一个破防的人自投罗网。`;
}

function translateGoatQuestion(text: string) {
  if (text.includes('老詹') && text.includes('历史地位')) return "Where do you place LeBron all-time?";
  if (text.includes('湖人') && text.includes('落后')) return 'The Lakers are down 15. What is your first thought?';
  if (text.includes('湖人') && text.includes('赢了')) return 'If the Lakers win, what do you say?';
  if (text.includes('湖人') && text.includes('输了')) return 'If the Lakers lose, what is the official explanation?';
  if (text.includes('最后一攻')) return 'LeBron passes on the final possession. Your take?';
  if (text.includes('411')) return 'How do you explain the 40K-10K-10K club?';
  if (text.includes('抱团')) return 'Someone says “superteam merchant.” How do you respond?';
  if (text.includes('你觉得自己懂球')) return 'Final question: do you think you know ball?';
  if (text.includes('继续被审判')) return 'Do you still want to be judged by the #2 GOAT?';
  return 'The #2 GOAT asks: choose the answer that respects legacy.';
}

function translateGoatAnswer(text: string) {
  const map: Record<string, string> = {
    '老詹要开始控场了': 'LeBron is about to control the game',
    '该退役了吧': 'Maybe it is retirement time',
    '尊重伟大': 'Respect greatness',
    '裁判帮忙': 'Refs helped',
    '伤病影响太大': 'Injuries changed everything',
    '确实老了': 'He is actually old',
    '篮球正确选择': 'Correct basketball play',
    '不敢投': 'Afraid to shoot',
    '稳稳总统山': 'Firmly on Mount Rushmore',
    '还能再吵十年': 'We can argue ten more years',
    '懂一点': 'I know a little',
    '非常懂': 'I absolutely know ball',
    '继续，我扛得住': 'Continue, I can take it',
    '不了，我要逃': 'Nope, I am escaping',
    '合理配置资源': 'Smart resource allocation',
    '确实队友多': 'Yeah, lots of help',
  };
  return map[text] || text;
}

function translateGoatRoast(text: string) {
  if (text.includes('尊重')) return 'Good. The legacy department appreciates your cooperation.';
  if (text.includes('截图')) return 'Screenshot saved. The purple-and-gold group chat is warming up.';
  if (text.includes('正确')) return 'Correct. You may now survive the first wave of comments.';
  if (text.includes('危险')) return 'Dangerous answer. Your mentions are about to become a playoff road game.';
  if (text.includes('懂事')) return 'Smart answer. The #2 GOAT approves your survival instincts.';
  if (text.includes('逃跑')) return 'Running away is also a tactic. Just do not call it composure.';
  return 'That answer has been reviewed by the legacy committee.';
}

function shuffleQuestions(items: JudgeQuestion[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

function scoreForAnswer(question: JudgeQuestion, option: 'a' | 'b') {
  if (option === 'a' && typeof question.scoreA === 'number') return question.scoreA;
  if (option === 'b' && typeof question.scoreB === 'number') return question.scoreB;
  const positiveA = /老詹|湖人|伟大|总统山|经验|尊重|高种子|数据|相信|历史|Legacy|legacy|紫金/.test(question.a + question.roastA);
  const negativeB = /退役|裁判|输了|不敢|逃|刷|黑|没了|自封|确实老/.test(question.b + question.roastB);
  if (option === 'a') return positiveA ? 6 : 2;
  return negativeB ? -7 : -2;
}





