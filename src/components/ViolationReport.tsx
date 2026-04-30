import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Twitter, X } from 'lucide-react';
import { JudgeResult } from '../engine/judgeTree';
import { getPersonalityArtAsset } from '../data/personalityArt';
import { Language, effectiveLanguage, t, teamName } from '../i18n';

interface ViolationReportProps {
  result: JudgeResult;
  onRestart: () => void;
  language: Language;
}

export function ViolationReport({ result, onRestart, language }: ViolationReportProps) {
  const { personality } = result;
  const artAsset = getPersonalityArtAsset(personality.id);
  const title = result.isHidden ? t(language, 'resultTitleHidden') : t(language, 'resultTitleBase');
  const isEnglish = effectiveLanguage(language) === 'en';
  const englishCopy = isEnglish ? getEnglishPersonalityCopy(result) : null;
  const report = isEnglish ? englishCopy?.report || [] : personality.report.slice(0, 2);
  const [showShareCard, setShowShareCard] = useState(false);
  const shareUrl = isEnglish
    ? 'https://nbti.15680673707g.workers.dev/'
    : 'https://nbti-basketball-1t7aw4nx.edgeone.cool';

  const handleShare = () => {
    const typeName = englishCopy?.name || personality.name;
    const quote = englishCopy?.quote || personality.quote;
    const shortQuote = quote.length > 80 ? quote.slice(0, 77) + '...' : quote;
    const tweetText = isEnglish
      ? `My NBTI type is ${personality.code}: ${typeName}\n\n"${shortQuote}"\n\nFind yours 👇\n${shareUrl}\n\n#NBAPlayoffs #NBTI`
      : `我的 NBTI 类型：${personality.code} ${typeName}\n\n"${shortQuote}"\n\n快来测你的 👇\n${shareUrl}\n\n#NBA #NBTI`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`, '_blank', 'noopener');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] overflow-y-auto bg-black/95 p-3 backdrop-blur-md"
    >
      <div className="mx-auto flex min-h-full max-w-[460px] items-center justify-center py-4">
        <motion.div
          initial={{ scale: 0.88, y: 30, rotate: -1 }}
          animate={{ scale: 1, y: 0, rotate: 0 }}
          exit={{ scale: 0.92, opacity: 0 }}
          className="relative w-full text-zinc-950"
        >
          <div className="relative min-h-[760px] overflow-hidden border-4 border-zinc-950 bg-[#f8f1df] p-4 shadow-[10px_10px_0_0_#ce1141] sm:aspect-[9/16] sm:min-h-0 sm:max-h-[86vh]">
            <div className="absolute -right-16 -top-16 h-44 w-44 rounded-full bg-orange-400/30" />
            <div className="absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-yellow-300/30" />
            <div className="relative flex h-full flex-col">
              <header className="shrink-0 text-center">
                <p className="font-lexend text-[10px] font-black uppercase tracking-[0.28em] text-zinc-500">{title}</p>
                <h2 className="mt-1 font-lexend text-3xl font-black leading-none">{personality.code}</h2>
                <p className="mt-1 text-sm font-black" style={{ color: personality.color }}>{englishCopy?.name || personality.name}</p>
              </header>

              <div className="mt-3 flex shrink-0 flex-col items-center">
                <PersonalityArt artPath={artAsset?.publicPath} fallback={personality.avatar} name={englishCopy?.name || personality.name} />
                <blockquote className="mt-2 w-full border-[3px] border-zinc-950 bg-white/85 p-2 text-center font-lexend text-sm font-black italic leading-snug shadow-[4px_4px_0_0_#111] sm:text-base">
                  “{englishCopy?.quote || personality.quote}”
                </blockquote>
              </div>

              <GoatResultRoast language={language} result={result} />

              <section className="mt-3 shrink-0 space-y-2 text-xs font-bold leading-5">
                {result.champion && <ChampionRow language={language} champion={result.champion} />}
                <div className="grid grid-cols-[70px_1fr] gap-2">
                  <span className="font-black text-zinc-500">{t(language, 'reportType')}</span>
                  <span>{result.isHidden ? t(language, 'hiddenType') : t(language, 'baseType')} · {englishCopy?.danger || personality.danger}</span>
                </div>
                <div className="grid grid-cols-[70px_1fr] gap-2">
                  <span className="font-black text-zinc-500">{t(language, 'reason')}</span>
                  <span className="line-clamp-2">{isEnglish ? getEnglishReason(result) : result.reason}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(englishCopy?.traits || personality.traits.slice(0, 4)).map(trait => (
                    <span key={trait} className="border-2 border-zinc-950 bg-white px-2 py-0.5 text-[10px] font-black shadow-[1px_1px_0_0_#111]">{trait}</span>
                  ))}
                </div>
                <div className="border-t-2 border-zinc-950 pt-2">
                  {report.map(line => <p key={line}>• {line}</p>)}
                </div>
              </section>

              <footer className="mt-2 shrink-0 border-t-2 border-zinc-950 pt-2 text-center">
                <p className="font-lexend text-sm font-black">▶ {isEnglish ? 'Scan to expose your basketball damage' : personality.cta} →</p>
                <p className="mt-1 text-[10px] font-bold text-zinc-500">{t(language, 'resultFooter')}</p>
              </footer>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button onClick={handleShare} className="neo-border flex items-center justify-center gap-2 bg-[#1d9bf0] px-4 py-4 font-lexend text-xs font-black text-white hover:bg-[#1a8cd8]">
              <Twitter size={16} /> {isEnglish ? 'Share on X' : '分享到 X'}
            </button>
            <button onClick={onRestart} className="neo-border flex items-center justify-center gap-2 bg-orange-500 px-4 py-4 font-lexend text-xs font-black text-black hover:bg-white">
              <RotateCcw size={16} /> {t(language, 'restart')}
            </button>
          </div>

          <button onClick={() => setShowShareCard(true)} className="neo-border mt-2 w-full bg-zinc-900 py-3 font-lexend text-[11px] font-black text-zinc-300 hover:bg-zinc-800">
            {isEnglish ? '📸 Get Share Card (screenshot & post)' : '📸 获取分享卡片（截图发推）'}
          </button>
        </motion.div>
      </div>

      <AnimatePresence>
        {showShareCard && (
          <ShareCardModal
            result={result}
            artPath={artAsset?.publicPath}
            language={language}
            englishCopy={englishCopy}
            onClose={() => setShowShareCard(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}


function ShareCardModal({ result, artPath, language, englishCopy, onClose }: {
  result: JudgeResult;
  artPath?: string;
  language: Language;
  englishCopy: ReturnType<typeof getEnglishPersonalityCopy> | null;
  onClose: () => void;
}) {
  const { personality } = result;
  const isEnglish = effectiveLanguage(language) === 'en';
  const typeName = englishCopy?.name || personality.name;
  const quote = englishCopy?.quote || personality.quote;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        className="relative w-full max-w-[360px]"
      >
        {/* Share Card */}
        <div
          className="relative overflow-hidden rounded-2xl"
          style={{
            background: 'linear-gradient(145deg, #0d1117 0%, #161b22 40%, #1a1f2e 100%)',
            aspectRatio: '4/5',
            boxShadow: '0 0 0 1px rgba(255,255,255,0.06), 0 25px 60px rgba(0,0,0,0.7)',
          }}
        >
          {/* Top glow */}
          <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full"
            style={{ background: 'radial-gradient(ellipse, rgba(56,139,253,0.18) 0%, transparent 70%)' }} />

          {/* Corner accents */}
          <div className="pointer-events-none absolute left-0 top-0 h-14 w-14 rounded-tl-2xl border-l-2 border-t-2 border-orange-500/30" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-14 w-14 rounded-br-2xl border-b-2 border-r-2 border-blue-500/30" />

          {/* Hashtags */}
          <div className="absolute right-5 top-5 flex gap-2 text-[11px] font-bold" style={{ color: '#58a6ff' }}>
            <span className="rounded-full border border-blue-500/20 bg-blue-500/15 px-2 py-0.5">#NBAPlayoffs</span>
            <span className="rounded-full border border-blue-500/20 bg-blue-500/15 px-2 py-0.5">#NBTI</span>
          </div>

          {/* Content */}
          <div className="flex h-full flex-col items-center px-8 pb-6 pt-10">
            <div className="text-[10px] font-black uppercase tracking-[4px] text-orange-400">
              {isEnglish ? 'Your NBTI Personality' : '你的 NBTI 人格'}
            </div>
            <div className="mt-2 text-center font-lexend text-2xl font-black leading-tight text-white">
              {isEnglish ? 'MY NBTI TYPE:' : '我的类型：'}
            </div>
            <div className="mt-1 text-center font-lexend text-2xl font-black leading-tight"
              style={{ background: 'linear-gradient(135deg, #388bfd, #a371f7, #f0883e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {personality.code}
            </div>
            <div className="mt-1 text-center text-sm font-black" style={{ color: personality.color }}>{typeName}</div>

            {/* Character image */}
            <div className="relative my-3 flex flex-1 items-center justify-center">
              <div className="pointer-events-none absolute h-52 w-52 rounded-full border border-blue-500/10" />
              <div className="pointer-events-none absolute h-64 w-64 rounded-full border border-purple-500/06" />
              {artPath ? (
                <img src={artPath} alt={typeName} className="h-36 w-36 object-contain"
                  style={{ filter: 'drop-shadow(0 0 20px rgba(56,139,253,0.3))' }} />
              ) : (
                <div className="grid h-36 w-36 place-items-center text-6xl">{personality.avatar}</div>
              )}
            </div>

            <div className="mb-3 h-px w-16 rounded" style={{ background: 'linear-gradient(90deg, transparent, rgba(56,139,253,0.4), transparent)' }} />

            <p className="line-clamp-2 text-center text-xs italic text-zinc-400">"{quote}"</p>

            <div className="mt-3 text-center text-xs font-bold text-zinc-400">
              {isEnglish ? 'Find yours 👉 ' : '测你的 👉 '}
              <span className="font-bold text-blue-400">{isEnglish ? 'nbti.15680673707g.workers.dev' : 'nbti-basketball-1t7aw4nx.edgeone.cool'}</span>
            </div>
          </div>

          {/* Brand badge */}
          <div className="absolute bottom-4 left-5 flex items-center gap-2">
            <img src="/assets/personality/ICON.png" alt="NBTI" className="h-5 w-5 rounded" onError={e => (e.currentTarget.style.display = 'none')} />
            <span className="text-[10px] font-bold tracking-wider" style={{ color: '#484f58' }}>NBTI ©2026</span>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-3 rounded-xl bg-zinc-900 p-3 text-center text-xs text-zinc-400">
          {isEnglish
            ? '📱 Screenshot this card → post to Twitter with your type!'
            : '📱 截图这张卡片 → 发到 Twitter/微博！'}
        </div>

        <button onClick={onClose} className="absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full bg-zinc-800 text-white hover:bg-zinc-700">
          <X size={14} />
        </button>
      </motion.div>
    </motion.div>
  );
}

function GoatResultRoast({ result, language }: { result: JudgeResult; language: Language }) {
  const line = effectiveLanguage(language) === 'en' ? getEnglishGoatRoast(result) : getGoatRoast(result);

  return (
    <div className="relative mt-2 grid grid-cols-[70px_1fr] gap-2 border-[3px] border-zinc-950 bg-zinc-950 p-2 text-white shadow-[4px_4px_0_0_#ce1141]">
      <div className="absolute -left-2 -top-2 rounded-full bg-yellow-300 px-2 py-0.5 font-lexend text-[9px] font-black text-black">GOAT MIC</div>
      <img src="/assets/personality/nbti-npc-deputy-goat-lebron.png" alt={t(language, 'deputyGoat')} className="h-20 object-contain drop-shadow-[0_8px_10px_rgba(0,0,0,0.45)]" />
      <div className="pt-2 text-[12px] font-bold leading-5">
        <div className="mb-1 font-lexend text-[10px] font-black text-yellow-300">{t(language, 'goatRoastLabel')}</div>
        “{line}”
      </div>
    </div>
  );
}

function getEnglishPersonalityCopy(result: JudgeResult) {
  const code = result.personality.code;
  const championName = result.champion ? teamName('en', result.champion) : 'Mystery Team';
  const hidden: Record<string, { name: string; quote: string; danger: string; traits: string[]; report: string[] }> = {
    HIDDEN_LAKERS_GOAT: { name: 'Extreme Lakers Crystal', quote: 'This is not a bracket. This is a purple-and-gold birth certificate.', danger: 'Secret SSS', traits: ['Lakers forever', 'LeBron shield', 'Objectivity banned'], report: ['Every important Lakers decision went purple-and-gold.', 'The system detected dangerous levels of legacy glazing.'] },
    HIDDEN_ULTRA_LOYAL: { name: 'One-Line Loyalist', quote: 'You came here to prove you never left your team.', danger: 'Loyalty overload', traits: ['One team only', 'Tears accepted', 'Auto-title ritual'], report: ['Your loyalty to one team exceeded normal playoff limits.', 'The app stopped asking and simply issued the certificate.'] },
    HIDDEN_PISTON_BELIEVER: { name: 'Detroit Faith Mechanic', quote: 'You believed even when the steering wheel was on fire.', danger: 'Industrial faith', traits: ['No brakes', 'Repair-shop hope', 'Detroit heart'], report: ['You trusted the Pistons route harder than common sense allowed.', 'This was less prediction and more emotional engine repair.'] },
    HIDDEN_BRACKET_ROBOT: { name: 'High-Seed Robot', quote: 'You turned the bracket into default spreadsheet sorting.', danger: 'Boring S', traits: ['Higher seed only', 'Correct to a fault', 'No content value'], report: ['Your picks matched seed order with suspicious obedience.', 'Correct? Yes. Fun at parties? Under review.'] },
    HIDDEN_HARDEN_REDEMPTION: { name: 'Beard Redemption Believer', quote: 'You believed in a Harden playoff redemption arc. Brave browser tab.', danger: 'Screenshot risk', traits: ['Beard faith', 'Comment backup', 'Redemption stocks'], report: ['You trusted the Cavs/Harden path all the way.', 'The internet has already prepared folders for receipts.'] },
    HIDDEN_WEMBY_ALIEN: { name: 'Alien Citizenship Applicant', quote: 'You are not picking a champion. You are applying for San Antonio space citizenship.', danger: 'Alien alert', traits: ['Physics optional', 'Future fear', 'Wemby signal'], report: ['You trusted Wemby to bend basketball physics.', 'Earth basketball has forwarded your application to space.'] },
    HIDDEN_CHAOS_BRACKET: { name: 'Chaos Bracket Goblin', quote: 'Your bracket looks stepped on by a cat. The content is elite.', danger: 'Chaos A+', traits: ['Upset addiction', 'Logic refusal', 'Group chat fuel'], report: ['You selected enough underdogs to make probability file a complaint.', 'The system cannot explain it, but wants to repost it.'] },
    GIANNIS_RAGE: { name: 'Greek Freak Rage Route', quote: 'The bracket has too much muscle mass and not enough brakes.', danger: 'Rim danger', traits: ['Full-court sprint', 'Rim violence', 'Humanity optional'], report: ['Giannis energy broke into the hidden pool.', 'Please reinforce the backboard before sharing.'] },
  };
  if (hidden[result.personality.id]) return hidden[result.personality.id];
  return {
    name: `${championName} Title Truther`,
    quote: `You picked ${championName}, and now you must live with the group chat evidence.`,
    danger: 'Roast pending',
    traits: ['Champion pick', 'Team filter', 'Confident clicking', code],
    report: [`You pushed the ${championName} to the title with your whole chest.`, 'The system recommends sharing this immediately and waiting for the first friend to crash out.'],
  };
}

function getEnglishReason(result: JudgeResult) {
  if (result.isHidden) return 'You triggered a secret route. The system stopped pretending to be objective.';
  if (result.champion) return `You picked the ${teamName('en', result.champion)} to win it all, so the card machine roasted you accordingly.`;
  return 'You filled the bracket with suspicious energy.';
}

function getEnglishGoatRoast(result: JudgeResult) {
  if (result.isHidden) {
    const hidden: Record<string, string> = {
      HIDDEN_LAKERS_GOAT: 'You pushed the Lakers all the way? Good. The purple-and-gold passport office is open.',
      HIDDEN_ULTRA_LOYAL: 'Long-pressing one team to the title is not analysis. It is digital incense.',
      HIDDEN_BRACKET_ROBOT: 'All high seeds? Correct, but your bracket has the flavor of a tax form.',
      HIDDEN_CHAOS_BRACKET: 'This bracket looks like a cat walked across the keyboard. Excellent content, terrible science.',
    };
    return hidden[result.personality.id] || 'Secret route unlocked. Even I had to pause the legacy documentary.';
  }
  if (result.champion?.id === 'LAL') return 'Lakers champion pick? Finally, someone respects the script—I mean, greatness.';
  if (result.champion) return `${teamName('en', result.champion)} champions? Bold. Not Lakers, but I respect a person willing to be wrong loudly.`;
  return 'No champion detected. That is not a bracket, that is a shrug with buttons.';
}

function getGoatRoast(result: JudgeResult) {
  const champion = result.champion?.name || '未知球队';
  const hiddenRoasts: Record<string, string> = {
    HIDDEN_LAKERS_GOAT: '你把湖人一路送上王座？别测了，紫金户口本已经给你加急。',
    HIDDEN_ULTRA_LOYAL: '长按一键到底，兄弟你不是填 bracket，你是在给主队上香。',
    HIDDEN_PISTON_BELIEVER: '活塞这条路你都敢信？底特律修车厂缺的就是你这种心脏。',
    HIDDEN_BRACKET_ROBOT: '全选高种子？正确是正确，但你这预测表比我的赛后发布会还稳。',
    HIDDEN_HARDEN_REDEMPTION: '你相信哈登季后赛救赎？我尊重，但互联网已经准备好截图了。',
    HIDDEN_WEMBY_ALIEN: '马刺夺冠？你不是懂球，你是提前接到了外星文明内线消息。',
    HIDDEN_CHAOS_BRACKET: '你这张表像被猫踩过键盘，但节目效果比全明星正赛强。',
    GIANNIS_RAGE: '字母哥都从后台冲出来了，你这 bracket 的肌肉含量明显超标。',
  };

  if (result.isHidden && hiddenRoasts[result.personality.id]) return hiddenRoasts[result.personality.id];

  const championRoasts: Record<string, string> = {
    OKC: '选雷霆？年轻人有未来，但你现在上车的样子很像准备说“我早就是雷密”。',
    PHX: '太阳夺冠？你这是在追冠军，还是在追落日滤镜和流量热搜？',
    SAS: '马刺夺冠？文班是外星人没错，但你这信号接得也太早了。',
    POR: '开拓者夺冠？波特兰的雨都没你这选择离谱，但我尊重诗人。',
    DEN: '掘金夺冠？行，约老师把篮球打成会计报表，你负责盖章。',
    MIN: '森林狼夺冠？你脑子里是不是已经自动播放十个爆扣混剪了。',
    LAL: '选湖人夺冠？有眼光。这个 legacy 我亲自盖章，评论区交给我处理。',
    HOU: '火箭夺冠？KD 行李箱刚放下，你就开始预订游行路线了是吧。',
    DET: '活塞夺冠？你不是预测，你是在废车场里寻找兰博基尼。',
    ORL: '魔术夺冠？这个选择很奥兰多：没人看懂，但你看起来很平静。',
    BOS: '绿军夺冠？你这不叫预测，叫继承祖产，旗帜墙都给你擦好了。',
    PHI: '76人夺冠？费城垃圾话已经领先二十分，比赛还没开始。',
    NYK: '尼克斯夺冠？麦迪逊广场先别喊王朝，隔壁邻居已经报警了。',
    ATL: '老鹰夺冠？特雷杨又要说自己是东部库里了，评论区准备开战。',
    CLE: '骑士夺冠？This is for you Cleveland，但哈登球迷先别开香槟。',
    TOR: '猛龙夺冠？加拿大群众情绪稳定，你这个选择倒是不太稳定。',
  };

  return result.champion?.id && championRoasts[result.champion.id]
    ? championRoasts[result.champion.id]
    : `你选 ${champion}？行，我尊重，但这张图我会存档。`;
}

function PersonalityArt({ artPath, fallback, name }: { artPath?: string; fallback: string; name: string }) {
  const [failed, setFailed] = useState(false);

  if (!artPath || failed) {
    return <div className="grid aspect-square w-[78%] max-w-[280px] place-items-center text-8xl sm:max-w-[315px]">{fallback}</div>;
  }

  return (
    <div className="aspect-square w-[78%] max-w-[280px] overflow-hidden rounded-xl border-4 border-zinc-950 bg-zinc-100 sm:max-w-[315px]">
      <img src={artPath} alt={`${name} 人格图`} className="h-full w-full object-contain" onError={() => setFailed(true)} />
    </div>
  );
}

function ChampionRow({ champion, language }: { champion: { id: string; name: string; logoUrl?: string; emoji: string }; language: Language }) {
  return (
    <div className="grid grid-cols-[70px_1fr] gap-2 text-xs">
      <div className="font-black text-zinc-500">{t(language, 'championPick')}</div>
      <div className="flex items-center gap-3 font-black">
        <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-zinc-950 bg-white p-1 shadow-[2px_2px_0_0_#111]">
          {champion.logoUrl ? <img src={champion.logoUrl} alt={`${teamName(language, champion)} logo`} className="h-full w-full object-contain" /> : champion.emoji}
        </span>
        <span>{teamName(language, champion)} {t(language, 'championSuffix')}</span>
      </div>
    </div>
  );
}





