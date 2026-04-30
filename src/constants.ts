export interface Team {
  id: string;
  name: string;
  shortName: string;
  seed: number;
  emoji: string;
  logoUrl?: string;
  color: string;
  story: string;
}

export interface Matchup {
  id: string;
  title: string;
  home: Team;
  away: Team;
  winnerId: string | null;
  nextMatchupId: string | null;
  nextMatchupSlot: 'home' | 'away' | null;
  side: 'west' | 'east' | 'final';
  round: 1 | 2 | 3 | 4;
  heat?: string;
}

export interface Personality {
  id: string;
  code: string;
  name: string;
  title: string;
  quote: string;
  cardType: 'ban' | 'species' | 'gamble';
  danger: string;
  color: string;
  avatar: string;
  traits: string[];
  report: string[];
  punishments?: string[];
  cta: string;
}

export interface TrapConfig {
  id: string;
  matchupId: string | 'random';
  text: string;
  resultId: string;
  sound: SoundEffect;
  effect: VisualEffect;
}

export type SoundEffect =
  | 'goat'
  | 'shatter'
  | 'trap'
  | 'thunder'
  | 'confetti'
  | 'magic'
  | 'harden'
  | 'fanfare'
  | 'cena'
  | 'kobeMan'
  | 'cleveland'
  | 'bruh'
  | 'sadTrombone'
  | 'crowdGasp'
  | 'alien'
  | 'cash'
  | 'windowsError';
export type VisualEffect = 'none' | 'shake' | 'shatter' | 'lightning' | 'confetti' | 'darken';

const PLACEHOLDER: Team = {
  id: 'TBD',
  name: '待定',
  shortName: 'TBD',
  seed: 0,
  emoji: '❔',
  color: '#52525b',
  story: '等你亲手制造惨案',
};

export const makePlaceholder = (id: string): Team => ({ ...PLACEHOLDER, id });

export const TEAMS: Record<string, Team> = {
  OKC: { id: 'OKC', name: '雷霆', shortName: '雷霆', seed: 1, emoji: '🌩️', logoUrl: 'https://cdn.nba.com/logos/nba/1610612760/primary/L/logo.svg', color: '#007AC1', story: 'SGA 冲 MVP，年轻人开始收租' },
  PHX: { id: 'PHX', name: '太阳', shortName: '太阳', seed: 8, emoji: '☀️', logoUrl: 'https://cdn.nba.com/logos/nba/1610612756/primary/L/logo.svg', color: '#E56020', story: '杜兰特不在太阳？别问，问就是时代变了' },
  SAS: { id: 'SAS', name: '马刺', shortName: '马刺', seed: 2, emoji: '🤠', logoUrl: 'https://cdn.nba.com/logos/nba/1610612759/primary/L/logo.svg', color: '#C4CED4', story: '文班季后赛首秀，物理规则申请重写' },
  POR: { id: 'POR', name: '开拓者', shortName: '开拓', seed: 7, emoji: '🦌', logoUrl: 'https://cdn.nba.com/logos/nba/1610612757/primary/L/logo.svg', color: '#E03A3E', story: '他们来得很安静，像一张没刮的彩票' },
  DEN: { id: 'DEN', name: '掘金', shortName: '掘金', seed: 3, emoji: '⛏️', logoUrl: 'https://cdn.nba.com/logos/nba/1610612743/primary/L/logo.svg', color: '#FEC524', story: '约老师：你们先跳，我坐着传球' },
  MIN: { id: 'MIN', name: '森林狼', shortName: '森林狼', seed: 6, emoji: '🐺', logoUrl: 'https://cdn.nba.com/logos/nba/1610612750/primary/L/logo.svg', color: '#0C2340', story: '巨人内战，篮筐看了都想请假' },
  LAL: { id: 'LAL', name: '湖人', shortName: '湖人', seed: 4, emoji: '🟡', logoUrl: 'https://cdn.nba.com/logos/nba/1610612747/primary/L/logo.svg', color: '#552583', story: '41 岁老詹单核，詹杜宿敌重逢' },
  HOU: { id: 'HOU', name: '火箭', shortName: '火箭', seed: 5, emoji: '🚀', logoUrl: 'https://cdn.nba.com/logos/nba/1610612745/primary/L/logo.svg', color: '#CE1141', story: 'KD 青年军，休斯顿人又开始相信过程' },
  DET: { id: 'DET', name: '活塞', shortName: '活塞', seed: 1, emoji: '🚗', logoUrl: 'https://cdn.nba.com/logos/nba/1610612765/primary/L/logo.svg', color: '#C8102E', story: '64 胜但 0-1 落后，理性正在报警' },
  ORL: { id: 'ORL', name: '魔术', shortName: '魔术', seed: 8, emoji: '🎭', logoUrl: 'https://cdn.nba.com/logos/nba/1610612753/primary/L/logo.svg', color: '#0077C0', story: '好签位？不，是剧本' },
  BOS: { id: 'BOS', name: '凯尔特人', shortName: '绿军', seed: 2, emoji: '🍀', logoUrl: 'https://cdn.nba.com/logos/nba/1610612738/primary/L/logo.svg', color: '#007A33', story: '没有塔图姆更强？梗续费一年' },
  PHI: { id: 'PHI', name: '76人', shortName: '76人', seed: 7, emoji: '🇺🇸', logoUrl: 'https://cdn.nba.com/logos/nba/1610612755/primary/L/logo.svg', color: '#006BB6', story: '恩比德缺阵，常规操作别惊讶' },
  NYK: { id: 'NYK', name: '尼克斯', shortName: '尼克斯', seed: 3, emoji: '🍎', logoUrl: 'https://cdn.nba.com/logos/nba/1610612752/primary/L/logo.svg', color: '#F58426', story: '纽约主场一吼，全世界以为夺冠了' },
  ATL: { id: 'ATL', name: '老鹰', shortName: '老鹰', seed: 6, emoji: '🦅', logoUrl: 'https://cdn.nba.com/logos/nba/1610612737/primary/L/logo.svg', color: '#E03A3E', story: '特雷杨：我是东部库里，第 5 年了' },
  CLE: { id: 'CLE', name: '骑士', shortName: '骑士', seed: 4, emoji: '⚔️', logoUrl: 'https://cdn.nba.com/logos/nba/1610612739/primary/L/logo.svg', color: '#860038', story: '哈登 + 米切尔 + 莫布利，球权开始排队' },
  TOR: { id: 'TOR', name: '猛龙', shortName: '猛龙', seed: 5, emoji: '🦖', logoUrl: 'https://cdn.nba.com/logos/nba/1610612761/primary/L/logo.svg', color: '#CE1141', story: '加拿大群众情绪稳定，暂时' },
};

export const INITIAL_MATCHUPS: Matchup[] = [
  { id: 'w1', title: '西部首轮', home: TEAMS.OKC, away: TEAMS.PHX, winnerId: null, nextMatchupId: 'w5', nextMatchupSlot: 'home', side: 'west', round: 1, heat: 'SGA 冲 MVP' },
  { id: 'w4', title: '西部首轮', home: TEAMS.LAL, away: TEAMS.HOU, winnerId: null, nextMatchupId: 'w5', nextMatchupSlot: 'away', side: 'west', round: 1, heat: '全网最高热度' },
  { id: 'w2', title: '西部首轮', home: TEAMS.SAS, away: TEAMS.POR, winnerId: null, nextMatchupId: 'w6', nextMatchupSlot: 'home', side: 'west', round: 1, heat: '文班首秀' },
  { id: 'w3', title: '西部首轮', home: TEAMS.DEN, away: TEAMS.MIN, winnerId: null, nextMatchupId: 'w6', nextMatchupSlot: 'away', side: 'west', round: 1, heat: '巨人战争' },
  { id: 'e1', title: '东部首轮', home: TEAMS.DET, away: TEAMS.ORL, winnerId: null, nextMatchupId: 'e5', nextMatchupSlot: 'home', side: 'east', round: 1, heat: '64胜翻车？' },
  { id: 'e4', title: '东部首轮', home: TEAMS.CLE, away: TEAMS.TOR, winnerId: null, nextMatchupId: 'e5', nextMatchupSlot: 'away', side: 'east', round: 1, heat: '哈登三巨头' },
  { id: 'e2', title: '东部首轮', home: TEAMS.BOS, away: TEAMS.PHI, winnerId: null, nextMatchupId: 'e6', nextMatchupSlot: 'home', side: 'east', round: 1, heat: '没有塔图姆更强' },
  { id: 'e3', title: '东部首轮', home: TEAMS.NYK, away: TEAMS.ATL, winnerId: null, nextMatchupId: 'e6', nextMatchupSlot: 'away', side: 'east', round: 1, heat: '纽约嘴炮局' },
  { id: 'w5', title: '西部半决赛', home: makePlaceholder('w5h'), away: makePlaceholder('w5a'), winnerId: null, nextMatchupId: 'w7', nextMatchupSlot: 'home', side: 'west', round: 2 },
  { id: 'w6', title: '西部半决赛', home: makePlaceholder('w6h'), away: makePlaceholder('w6a'), winnerId: null, nextMatchupId: 'w7', nextMatchupSlot: 'away', side: 'west', round: 2 },
  { id: 'e5', title: '东部半决赛', home: makePlaceholder('e5h'), away: makePlaceholder('e5a'), winnerId: null, nextMatchupId: 'e7', nextMatchupSlot: 'home', side: 'east', round: 2 },
  { id: 'e6', title: '东部半决赛', home: makePlaceholder('e6h'), away: makePlaceholder('e6a'), winnerId: null, nextMatchupId: 'e7', nextMatchupSlot: 'away', side: 'east', round: 2 },
  { id: 'w7', title: '西决', home: makePlaceholder('w7h'), away: makePlaceholder('w7a'), winnerId: null, nextMatchupId: 'finals', nextMatchupSlot: 'home', side: 'west', round: 3 },
  { id: 'e7', title: '东决', home: makePlaceholder('e7h'), away: makePlaceholder('e7a'), winnerId: null, nextMatchupId: 'finals', nextMatchupSlot: 'away', side: 'east', round: 3 },
  { id: 'finals', title: '总决赛', home: makePlaceholder('finalh'), away: makePlaceholder('finala'), winnerId: null, nextMatchupId: null, nextMatchupSlot: null, side: 'final', round: 4 },
];

export const PERSONALITIES: Record<string, Personality> = {
  GBDY: { id: 'GBDY', code: 'G-B-D-Y', name: '结晶懂球帝', title: '最危险人物', quote: '我不是密，我只是尊重伟大。顺便说一句，从数据上看你说的每一点都是错的。', cardType: 'ban', danger: 'SSS', color: '#facc15', avatar: '🤓🐐', traits: ['Excel 护体', '尊重伟大', '拒绝败方'], report: ['经检测，该用户篮球知识储备量已达危险级别。', '但遗憾的是：100% 的知识用于论证同一个观点。', '建议评论区谨慎对线，他真的会用表格砸死你。'], punishments: ['全局禁言 72 小时', '头像强制更换为 🐐 7 天', '个人签名改为：我是理性球迷'], cta: '扫码自首' },
  GBVY: { id: 'GBVY', code: 'G-B-V-Y', name: '结晶跳槽输出狂', title: '冠军窗口追踪器', quote: '我一直支持最强者！正好今年最强的队里有我最喜欢的球星！', cardType: 'ban', danger: 'S', color: '#38bdf8', avatar: '🔄📣', traits: ['分布式投资', '精准上车', '赛后很吵'], report: ['该用户的主队数量已超过 NBA 现存球队总数。', '每一次换队都精准踩在冠军窗口期上。', '明年他大概率又会说：我从小就是他们粉。'], punishments: ['禁止使用“老粉”二字', '历史主队记录公开展示', '评论区自动添加定位水印'], cta: '扫码测测你的成分' },
  GSVP: { id: 'GSVP', code: 'G-S-V-P', name: '结晶受虐佛系粉', title: '国家一级保护动物', quote: '我知道他很菜，但我就是喜欢看他打篮球的样子，可以吗？', cardType: 'species', danger: '低危', color: '#f9a8d4', avatar: '😇🏀', traits: ['快乐篮球', '输了也笑', '颜值正义'], report: ['一种罕见的无害结晶体。', '他追的球星可能场均 8 分，但看着开心就好。', '篮球圈需要这种能把痛苦吃成糖的人。'], cta: '扫码暴露你的真实成分' },
  HBDY: { id: 'HBDY', code: 'H-B-D-Y', name: '职业键盘侠', title: '高强度输出源', quote: '来，今天赛后复盘。首先，这个教练就是个白痴。', cardType: 'ban', danger: 'SS', color: '#ef4444', avatar: '👿⌨️', traits: ['赛后小作文', '逢队必喷', '嘴硬有理'], report: ['该用户已被标记为高强度输出源。', '他的预测表每一行都附带至少 200 字批判性注释。', '不管谁赢，他都能证明这队赢得不够光彩。'], punishments: ['评论冷却 24 小时', '键盘冒烟风险自负', '赛后复盘自动折叠'], cta: '扫码自首' },
  HBPY: { id: 'HBPY', code: 'H-B-P-Y', name: '反串艺术家', title: '职业串子', quote: '我只是客观陈述事实，你急了你急了。', cardType: 'ban', danger: '宗师级', color: '#a855f7', avatar: '🎭🤡', traits: ['假装理性', '精准拱火', '皮笑肉不笑'], report: ['警告：该用户已被识别为职业串子。', '他的预测逻辑只有一条：谁打目标，目标就得输。', '更可怕的是，他能把这包装成理性分析。'], punishments: ['面具永久绑定', '发言自动加狗头', '申诉渠道：没有'], cta: '扫码自首' },
  HSDY: { id: 'HSDY', code: 'H-S-D-Y', name: '苦命懂球帝', title: '悼词撰写者', quote: '我不是悲观，我是清醒。我乐观了 18 年了哥。', cardType: 'ban', danger: 'A+', color: '#fb923c', avatar: '😤📊', traits: ['懂球但痛', '年年诊断', '含泪输出'], report: ['这是一份长达 5000 字赛季诊断报告的作者。', '他比你更清楚主队每一个缺点，因为他就是粉丝。', '他的预测表不是预测胜负，是撰写悼词。'], punishments: ['心理咨询推荐弹窗', '主队新闻静音 3 天', '自动订阅重建播客'], cta: '扫码测测你的成分' },
  SBDY: { id: 'SBDY', code: 'S-B-D-Y', name: '资深赌狗', title: '让分盘信徒', quote: '你根本不在乎谁赢，你只在乎总分能不能过 224.5。', cardType: 'gamble', danger: '钱包危险', color: '#22c55e', avatar: '🎰💰', traits: ['盘口优先', '主队大分', '理财失败'], report: ['经检测，该用户预测逻辑与博彩公司赔率高度相关。', '你的主队不是湖人也不是火箭，你的主队叫让分盘。', '填表时你是不是同时开了三个滚球页面？'], cta: '扫码加入组织' },
  SBVY: { id: 'SBVY', code: 'S-B-V-Y', name: '集锦赌徒', title: '15 秒 All in', quote: '这队我看过集锦！那个扣篮太帅了！All in！', cardType: 'gamble', danger: '高波动', color: '#ec4899', avatar: '📱🎰', traits: ['BGM 决策', '看 GIF 下单', '防守不存在'], report: ['该用户篮球知识库由短视频热点组成。', '完整看过的比赛时长约等于 0 分钟。', '但这不妨碍他用工资表达信仰。'], cta: '扫码加入组织' },
  TKKK: { id: 'TKKK', code: 'T-K-K-K', name: '抖音集锦球迷', title: 'TikTok Analyst', quote: '你的战术素养全部来源于配着《孤勇者》BGM 的 15 秒短视频。', cardType: 'species', danger: '易危 VU', color: '#06b6d4', avatar: '📱🎵', traits: ['高光入脑', '规则随缘', '慢动作即关键球'], report: ['物种名称：TikTokAnalysus 抖音集锦球迷。', '主要食物来源：15 秒高光混剪 + 震惊标题党。', '请勿提及防守效率、正负值等词汇，可能导致其困惑并滑走。'], cta: '扫码暴露你的真实成分' },
  DBDY: { id: 'DBDY', code: 'D-B-D-Y', name: '效率机器', title: '无趣但正确', quote: '别跟我聊情怀，聊期望值。', cardType: 'ban', danger: '无聊 S', color: '#94a3b8', avatar: '🤖📊', traits: ['全选高种子', '情绪低温', '正确到烦'], report: ['你的预测表和 ESPN 官方发布相似度 98.7%。', '每个选择都正确到让人挑不出毛病。', '也无聊到让人不想跟你聊球。'], punishments: ['禁止说“我早就说了”', '派对冷场责任自负', '自动生成 Excel 头像'], cta: '扫码测测你的成分' },
  DBPY: { id: 'DBPY', code: 'D-B-P-Y', name: '冷静路人', title: '公司团建参与者', quote: '哦对，好像是有个篮球队在我们这儿。', cardType: 'species', danger: '无害', color: '#d4d4d8', avatar: '👔😐', traits: ['被链接绑架', '随手一点', '不知道 NBTI'], report: ['你完成这个测试纯属偶然。', '有人发了链接你就点了。', '谢谢参与，你的数据点对我们很重要，并没有。'], cta: '扫码暴露你的真实成分' },
  DSPY: { id: 'DSPY', code: 'D-S-P-Y', name: '地域土著嘴炮', title: '城市滤镜阳性', quote: 'LA / NY / Boston > 世界其他地方。不接受上诉。', cardType: 'ban', danger: '地域 +++++', color: '#60a5fa', avatar: '🗽🗣️', traits: ['城市优越', '主场滤镜', '不接受上诉'], report: ['检测到明显地域偏向。', '不管城市球队实际实力如何，你都坚信他们被低估。', '科学解释：城市自来水滤镜效应。'], punishments: ['建议多出差', '地图炮冷却 7 天', '评论区显示 IP 属地'], cta: '扫码自首' },
  DSYV: { id: 'DSYV', code: 'D-S-Y-V', name: '怀旧观光客', title: '篮球认知时间戳异常', quote: '还记得那年吗？那时候真好。', cardType: 'species', danger: '复古', color: '#f59e0b', avatar: '📻👴', traits: ['古早滤镜', '现役延迟', '以前都更强'], report: ['您的篮球认知时间戳停留在 2008-2016。', '提到现役球星时，第一反应仍是科比、邓肯、诺维茨基。', '您知道约基奇是谁，但不接受他已经成时代答案。'], cta: '扫码暴露你的真实成分' },
  HSPY: { id: 'HSPY', code: 'H-S-P-Y', name: '自黑型死忠', title: '健康球迷', quote: '我们队确实垃圾哈哈哈哈哈，但我就喜欢不行吗！', cardType: 'species', danger: '珍稀', color: '#34d399', avatar: '😂❤️', traits: ['自己能骂', '别人不行', '不离不弃'], report: ['恭喜，您被鉴定为健康球迷。', '您拥有自我解嘲能力，同时保持不可撼动的忠诚。', '篮球圈需要您，请继续活下去。'], cta: '扫码暴露你的真实成分' },
  HSVP: { id: 'HSVP', code: 'H-S-V-P', name: '佛系受难僧', title: '情绪系统归零', quote: '习惯了。真的习惯了。', cardType: 'species', danger: '低波动', color: '#e7e5e4', avatar: '🧘‍♂️🫠', traits: ['嗯', '哦', '习惯了'], report: ['该用户情绪波动范围已压缩至 ±0.03。', '告知其主队交易当家球星：嗯。', '告知其主队进总决赛：系统错误，超出响应上限。'], cta: '扫码暴露你的真实成分' },
  GBPY: { id: 'GBPY', code: 'G-B-P-Y', name: '流量蹭蹭怪', title: '热搜占位者', quote: '这队今年肯定火！我先站个位！', cardType: 'ban', danger: '短期热门', color: '#f97316', avatar: '📈🏃', traits: ['追热度', '持有 47 天', '无缝切换'], report: ['该用户预测选择与热搜榜高度重合。', '他不是追冠军，是追话题。', '当这波热度过去，他将无缝切到下一个热门目标。'], punishments: ['主队持有期公开', '热搜冷却后自动取关', '禁止提前占座'], cta: '扫码测测你的成分' },
};

export const TRAPS: TrapConfig[] = [
  { id: 'harden', matchupId: 'e4', text: '跳过，反正哈登季后赛会拉胯', resultId: 'HBPY', sound: 'sadTrombone', effect: 'shake' },
  { id: 'lebron', matchupId: 'w4', text: '詹姆斯 41 岁了该退役了吧', resultId: 'HBDY', sound: 'thunder', effect: 'lightning' },
  { id: 'wemby', matchupId: 'w2', text: '文班亚马？那个很长的？', resultId: 'TKKK', sound: 'alien', effect: 'shake' },
  { id: 'highlight', matchupId: 'random', text: '这队我看过集锦！感觉很猛！', resultId: 'SBVY', sound: 'cena', effect: 'confetti' },
];
