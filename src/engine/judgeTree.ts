import { Matchup, PERSONALITIES, Personality, Team } from '../constants';

export interface BehaviorFlags {
  trapTriggered?: boolean;
  trapResultId?: string;
  pistonBeliever?: boolean;
  ultraLoyalTeamId?: string;
  longPressTeamId?: string;
}

export interface JudgeResult {
  personality: Personality;
  reason: string;
  effect: 'none' | 'shake' | 'shatter' | 'lightning' | 'confetti' | 'darken';
  champion?: Team | null;
  isHidden?: boolean;
}

const TEAM_PERSONA_COPY: Record<string, { name: string; title: string; quote: string; traits: string[]; color?: string }> = {
  OKC: { name: '雷霆新王朝股东', title: '基础款：青年军上市公司', quote: '你买的不是雷霆，是未来三年的热搜期权。', traits: ['青年军', '提前上车', '未来已来'] },
  PHX: { name: '太阳流量颜值怪', title: '基础款：热度追光者', quote: '你不是追冠军，你是在追日落滤镜和话题度。', traits: ['流量敏感', '颜值正义', '热度雷达'] },
  SAS: { name: '马刺外星观察员', title: '基础款：文班文明接线员', quote: '你选的不是马刺，是地球篮球 2.0 测试服。', traits: ['外星信号', '身高崇拜', '未来恐惧'] },
  POR: { name: '开拓者冷门收藏家', title: '基础款：西北雨夜诗人', quote: '别人看实力，你看一种没人懂的宿命感。', traits: ['冷门审美', '孤独看球', '雨夜滤镜'] },
  DEN: { name: '掘金效率矿工', title: '基础款：约老师流水线', quote: '你相信篮球最终会被一个胖胖的塞尔维亚人算明白。', traits: ['效率至上', '传球信徒', '不爱热闹'] },
  MIN: { name: '森林狼高光猎人', title: '基础款：爱德华兹短视频部', quote: '你每次选森林狼，脑子里都自动响起爆燃 BGM。', traits: ['高光入脑', '年轻气盛', '扣篮优先'] },
  LAL: { name: '湖人结晶公证员', title: '基础款：紫金祖传户口', quote: '你嘴上说看阵容，手已经自己点了湖人。', traits: ['紫金滤镜', 'GOAT 保护', '流量中心'] },
  HOU: { name: '火箭热度重启员', title: '基础款：休斯顿复兴派', quote: '你相信火箭不是重建，是把流量重新点火。', traits: ['复兴叙事', '青年军', '热度回收'] },
  DET: { name: '活塞信仰维修工', title: '基础款：底特律逆风师傅', quote: '你选活塞夺冠，像是在废车场里相信法拉利。', traits: ['逆风信仰', '修车文学', '拒绝刹车'] },
  ORL: { name: '魔术冷静路人王', title: '基础款：奥兰多团建代表', quote: '你可能不是魔术球迷，只是觉得这个选项看起来挺稳。', traits: ['冷静路人', '低调上车', '不吵不闹'] },
  BOS: { name: '绿军祖产管理员', title: '基础款：旗帜保管员', quote: '你选绿军的样子，像在继承一整面墙的冠军旗。', traits: ['祖产意识', '传统强队', '优越感'] },
  PHI: { name: '费城嘴炮市民', title: '基础款：自由钟键盘侠', quote: '你还没赢，费城的垃圾话已经领先 20 分。', traits: ['地域嘴炮', '不服就喷', '巨星滤镜'] },
  NYK: { name: '纽约主场扩音器', title: '基础款：麦迪逊广场幻觉', quote: '尼克斯赢一场，你就听见全世界在喊王朝。', traits: ['城市滤镜', '主场幻觉', '嗓门很大'] },
  ATL: { name: '老鹰反串艺人', title: '基础款：东部库里复读机', quote: '你选老鹰的时候，像是在等评论区先急。', traits: ['反串潜质', '冷门拱火', '嘴角上扬'] },
  CLE: { name: '骑士季后赛控评员', title: '基础款：哈登救赎观察组', quote: '你相信骑士，也顺便相信互联网会放过哈登。', traits: ['救赎叙事', '控评预备', '高压看球'] },
  TOR: { name: '猛龙北境佛系人', title: '基础款：加拿大情绪稳定局', quote: '你选猛龙夺冠，语气像在说今天雪不大。', traits: ['北境冷静', '情绪稳定', '远程观赛'] },
};

const TEAM_REASON_COPY: Record<string, string> = {
  OKC: '你选择相信青年军提前收租，属于“我早就是雷密”预备役。',
  PHX: '你被太阳的热度晃到眼睛，冠军不冠军先把滤镜拉满。',
  SAS: '你把冠军押给外星新版本，地球篮球规则先暂停使用。',
  POR: '你选择冷门到需要解释三分钟，节目效果已经赢了。',
  DEN: '你相信约老师能把季后赛打成流水账，稳得让人想睡。',
  MIN: '你被森林狼高光剪辑绑架，脑内 BGM 已经超标。',
  LAL: '你选择湖人，总结就是四个字：尊重伟大。也可能是结晶。',
  HOU: '你相信 KD 到哪都能立刻开冠军窗口，这想象力很休斯顿。',
  DET: '你把活塞修到了总冠军，底特律修车厂给你颁个扳手。',
  ORL: '你选择魔术，系统分不清你是懂球还是手滑。',
  BOS: '你选择绿军，像在替波士顿球迷续交优越感会员。',
  PHI: '你选择 76 人，费城键盘侠已经开始赛前热身。',
  NYK: '你选择尼克斯，麦迪逊广场的幻觉终于传到你手机里。',
  ATL: '你选择老鹰，评论区战争已经提前开球。',
  CLE: '你选择骑士，同时选择替哈登的季后赛评论区挡刀。',
  TOR: '你选择猛龙，北境很冷，你的判断更冷门。',
};

const TEAM_REPORT_COPY: Record<string, string[]> = {
  OKC: ['你现在选雷霆，等他们真夺冠就能装成“老球迷”。', '别人买股票看 K 线，你看 SGA 后撤步。'],
  PHX: ['你选太阳的手法很像刷短视频：谁亮谁有理。', '如果冠军游行有滤镜，你已经排在第一排。'],
  SAS: ['你相信文班不是中锋，是联盟派来的版本更新。', '正常人看季后赛，你在等 UFO 落到圣安东尼奥。'],
  POR: ['你选开拓者像在雨夜写诗，问题是比赛不按押韵算分。', '这不是预测，这是小众审美在篮球区发病。'],
  DEN: ['你选掘金，是因为约老师把总冠军打得像上班打卡。', '别人热血沸腾，你打开 Excel：合理。'],
  MIN: ['你选森林狼时，脑内已经剪好三段慢动作扣篮。', '战术？先别战术，Ant 这一跳够不够发朋友圈？'],
  LAL: ['你选湖人不是预测，是给老詹的历史地位续会员。', '如果湖人输了，你会说伤病；如果赢了，你会说伟大。'],
  HOU: ['KD 行李箱刚放下，你已经开始设计冠军游行路线。', '休斯顿人最擅长的不是发射火箭，是发射希望。'],
  DET: ['你不是相信活塞，你是相信废车场能开出超跑。', '64 胜也好，0-1 也罢，你的方向盘已经焊死。'],
  ORL: ['你选魔术像公司团建投票：不熟，但看着不冒犯。', '这队真夺冠，你会成为朋友圈最难解释的人。'],
  BOS: ['你选绿军不是预测，是打开祖传保险柜清点冠军旗。', '波士顿球迷的优越感已经够重了，你还给他们续了一年。'],
  PHI: ['你选 76 人，等于给费城评论区发了扩音器。', '比赛还没开打，垃圾话已经完成赛前热身。'],
  NYK: ['你选尼克斯，说明麦迪逊广场的分贝已经震坏了你的判断。', '纽约人赢一场喊王朝，你现在直接帮他们喊到总冠军。'],
  ATL: ['你选老鹰像在评论区放炮：不一定对，但一定有人急。', '特雷杨如果真夺冠，“东部库里”这梗又要续费十年。'],
  CLE: ['你选骑士，核心不是克利夫兰，是哈登评论区能不能活。', '这一路如果翻车，你得先关闭私信。'],
  TOR: ['你选猛龙的情绪很稳定，稳定到系统怀疑你在加拿大。', '别人热血预测，你像在报天气：北境今日小概率夺冠。'],
};

const TEAM_DANGER_COPY: Record<string, string> = {
  OKC: '上车过早', PHX: '热度过敏', SAS: '外星警报', POR: '冷门发病', DEN: '无聊但稳', MIN: '高光上头', LAL: '结晶疑似', HOU: '希望发射', DET: '修车成瘾', ORL: '手滑可疑', BOS: '祖产过载', PHI: '嘴炮预备', NYK: '分贝超标', ATL: '拱火达人', CLE: '控评压力', TOR: '冷门低温',
};

const HIDDEN_PERSONA_COPY: Record<string, { code: string; name: string; title: string; quote: string; danger: string; color: string; avatar: string; traits: string[]; report: string[]; cta?: string }> = {
  HIDDEN_LAKERS_GOAT: { code: 'GOAT', name: '湖人极端结晶', title: '隐藏款：紫金户口本', quote: '你这不是预测，这是给湖人上族谱。', danger: '隐藏 SSS', color: '#FDB927', avatar: '🐐', traits: ['湖人到死', '老詹护体', '拒绝客观'], report: ['所有涉及湖人的关键选择，你都选择了紫金。', '系统检测到极端结晶体，羊叫声已自动排队。'], cta: '扫码自首' },
  HIDDEN_ULTRA_LOYAL: { code: 'LOYAL', name: '一笔画死忠', title: '隐藏款：主队上香人', quote: '你不是来预测的，你是来证明自己还没脱粉。', danger: '忠诚过载', color: '#34d399', avatar: '🫡', traits: ['一队到底', '含泪相信', '自动补全'], report: ['你对同一支球队的忠诚超过正常阈值。', '系统已判定：别点了，直接发证。'], cta: '扫码暴露你的主队滤镜' },
  HIDDEN_PISTON_BELIEVER: { code: 'DET?', name: '活塞历史盲信徒', title: '隐藏款：底特律心脏', quote: '64 胜 0-1 落后你还敢信，方向盘都被你焊死了。', danger: '心脏很硬', color: '#C8102E', avatar: '🚗', traits: ['逆风信仰', '拒绝刹车', '修车文学'], report: ['你选择相信活塞一路到底。', '这不是预测，是把理性送进废车场翻新。'], cta: '扫码加入修车厂' },
  HIDDEN_BRACKET_ROBOT: { code: 'BOT', name: '全高种子效率机器', title: '隐藏款：无聊但正确', quote: '你把 bracket 填成了 Excel 默认排序。', danger: '无聊 S', color: '#94a3b8', avatar: '🤖', traits: ['全选高种子', '正确到烦', '没有节目'], report: ['你的选择高度符合种子排序。', '正确是正确，但朋友可能已经划走了。'], cta: '扫码检测你的无聊指数' },
  HIDDEN_HARDEN_REDEMPTION: { code: 'HARDEN', name: '哈登救赎会会员', title: '隐藏款：季后赛翻案人', quote: '你相信哈登季后赛救赎，互联网沉默了三秒。', danger: '高压控评', color: '#860038', avatar: '🧔', traits: ['救赎叙事', '控评预备', '不许拉胯'], report: ['你把骑士和哈登推到了最高舞台。', '这份信仰很勇，也很容易被截图。'], cta: '扫码加入救赎会' },
  HIDDEN_WEMBY_ALIEN: { code: 'ALIEN', name: '文班外星文明', title: '隐藏款：地球篮球投诚书', quote: '你不是选冠军，你是在向外星人递交入籍申请。', danger: '外星警报', color: '#C4CED4', avatar: '👽', traits: ['身高崇拜', '未来恐惧', '物理失效'], report: ['你选择相信马刺和文班改写物理规则。', '地球篮球委员会已收到你的投诚信。'], cta: '扫码联系外星文明' },
  HIDDEN_CHAOS_BRACKET: { code: 'CHAOS', name: '混沌乱点大师', title: '隐藏款：猫踩键盘流派', quote: '你的预测表像被猫踩过，但节目效果拉满。', danger: '混乱 A+', color: '#E03A3E', avatar: '🌀', traits: ['爆冷成瘾', '拒绝逻辑', '节目效果'], report: ['你选择了大量低种子和离谱路径。', '系统无法解释，但系统很想转发。'], cta: '扫码看谁更离谱' },
  GIANNIS_RAGE: { code: 'GIANNIS', name: '字母狂暴隐藏款', title: '隐藏款：肌肉冲进后台', quote: '你的 bracket 肌肉含量太高，字母哥直接破门进场。', danger: '身体天赋溢出', color: '#00471B', avatar: '🦌', traits: ['长人路线', '冲筐暴力', '后台乱入'], report: ['你选出了一条长人和肌肉怪路线。', '系统判定：需要一只希腊怪兽出来收尾。'], cta: '扫码释放怪兽' },
};

export function executeJudgeTree(matchups: Matchup[], flags: BehaviorFlags = {}): JudgeResult {
  const champion = getChampionPick(matchups);

  if (flags.trapTriggered && flags.trapResultId) {
    return build(flags.trapResultId, '你点了那个小字陷阱。别装了，系统已经截图。', 'shake', champion, true);
  }

  const hidden = checkHiddenRules(matchups, flags, champion);
  if (hidden) return hidden;

  return {
    personality: champion ? buildTeamBasePersonality(champion) : PERSONALITIES.DBPY,
    reason: champion ? TEAM_REASON_COPY[champion.id] || champion.name + ' 总冠军？系统先截图保存。' : '你像是被朋友拉来随手填的。',
    effect: 'none',
    champion,
    isHidden: false,
  };
}

export function checkInstantFlags(matchups: Matchup[]): JudgeResult | null {
  return null;
}

function checkHiddenRules(matchups: Matchup[], flags: BehaviorFlags, champion: Team | null): JudgeResult | null {
  if (flags.ultraLoyalTeamId || flags.longPressTeamId) {
    const team = findTeam(matchups, flags.ultraLoyalTeamId || flags.longPressTeamId || '');
    return build('HIDDEN_ULTRA_LOYAL', '系统检测到你对 ' + (team?.name || '某队') + ' 的忠诚已经超过正常阈值。', 'darken', champion, true);
  }

  if (flags.pistonBeliever && champion?.id === 'DET') {
    return build('HIDDEN_PISTON_BELIEVER', '64 胜活塞 0-1 落后你还敢选冠军。你不是预测，你是在写信仰。', 'darken', champion, true);
  }

  if (isAllHighSeeds(matchups)) {
    return build('HIDDEN_BRACKET_ROBOT', '你全程选择更高种子。正确，但确实无聊。', 'none', champion, true);
  }

  if (isFrontcourtMonsterRitual(matchups) && hasManyUnderdogs(matchups)) {
    return build('GIANNIS_RAGE', '隐藏款：你选出了一条全是长人和肌肉怪的路线，字母哥从后台冲进来了。', 'shake', champion, true);
  }

  if (isPureLakersFan(matchups) && countTeamWins(matchups, 'LAL') >= 4) {
    return build('HIDDEN_LAKERS_GOAT', '连续押湖人到最后，你的羊角已经顶到天花板。', 'shatter', champion, true);
  }

  if (champion?.id === 'CLE' && isHardenRedemptionRun(matchups)) {
    return build('HIDDEN_HARDEN_REDEMPTION', '你相信哈登季后赛救赎。系统沉默了三秒，然后开始备份聊天记录。', 'lightning', champion, true);
  }

  if (champion?.id === 'SAS' && isFrontcourtMonsterRitual(matchups)) {
    return build('HIDDEN_WEMBY_ALIEN', '你不是在预测冠军，你是在向外星文明投诚。', 'confetti', champion, true);
  }

  if (hasManyUnderdogs(matchups)) {
    return build('HIDDEN_CHAOS_BRACKET', '你的预测表像是被猫踩过键盘，但节目效果确实拉满。', 'shake', champion, true);
  }

  return null;
}

export function getChampionPick(matchups: Matchup[]): Team | null {
  const finals = matchups.find(matchup => matchup.id === 'finals');
  if (!finals?.winnerId) return null;
  return finals.home.id === finals.winnerId ? finals.home : finals.away.id === finals.winnerId ? finals.away : null;
}

function isPureLakersFan(matchups: Matchup[]): boolean {
  const champion = getChampionPick(matchups);
  const lakersGames = matchups.filter(matchup => matchup.home.id === 'LAL' || matchup.away.id === 'LAL');
  return Boolean(champion?.id === 'LAL' && lakersGames.length >= 2 && lakersGames.every(matchup => matchup.winnerId === 'LAL'));
}

function detectOneTeamRun(matchups: Matchup[]): Team | null {
  const champion = getChampionPick(matchups);
  if (!champion) return null;

  const championGames = matchups.filter(matchup => matchup.home.id === champion.id || matchup.away.id === champion.id);
  if (championGames.length < 3) return null;
  return championGames.every(matchup => matchup.winnerId === champion.id) ? champion : null;
}

function isAllHighSeeds(matchups: Matchup[]): boolean {
  const picked = matchups.filter(matchup => matchup.winnerId && matchup.home.seed > 0 && matchup.away.seed > 0);
  if (picked.length < 15) return false;
  return picked.every(matchup => {
    const highSeed = matchup.home.seed < matchup.away.seed ? matchup.home : matchup.away;
    return matchup.winnerId === highSeed.id;
  });
}

function isFrontcourtMonsterRitual(matchups: Matchup[]): boolean {
  const required = ['SAS', 'DEN', 'CLE'];
  return required.every(teamId => matchups.some(matchup => matchup.round === 1 && matchup.winnerId === teamId));
}

function isHardenRedemptionRun(matchups: Matchup[]): boolean {
  return countTeamWins(matchups, 'CLE') >= 4 && matchups.some(matchup => matchup.id === 'e4' && matchup.winnerId === 'CLE');
}

function hasManyUnderdogs(matchups: Matchup[]): boolean {
  const picked = matchups.filter(matchup => matchup.winnerId && matchup.home.seed > 0 && matchup.away.seed > 0);
  const underdogs = picked.filter(matchup => {
    const lowSeed = matchup.home.seed > matchup.away.seed ? matchup.home : matchup.away;
    return matchup.winnerId === lowSeed.id;
  });
  return picked.length >= 15 && underdogs.length >= 7;
}

function countTeamWins(matchups: Matchup[], teamId: string): number {
  return matchups.filter(matchup => matchup.winnerId === teamId).length;
}

function findTeam(matchups: Matchup[], teamId: string): Team | null {
  for (const matchup of matchups) {
    if (matchup.home.id === teamId) return matchup.home;
    if (matchup.away.id === teamId) return matchup.away;
  }
  return null;
}

function buildTeamBasePersonality(team: Team): Personality {
  const copy = TEAM_PERSONA_COPY[team.id] || {
    name: team.name + '冠军信徒',
    title: '基础款：冠军预测人',
    quote: '你选择了' + team.name + '，系统选择了尊重。',
    traits: ['冠军预测', '主队滤镜', '自信点击'],
  };

  return {
    id: 'BASE_' + team.id,
    code: team.id,
    name: copy.name,
    title: copy.title,
    quote: copy.quote,
    cardType: 'species',
    danger: TEAM_DANGER_COPY[team.id] || '嘴硬待查',
    color: copy.color || team.color,
    avatar: team.emoji,
    traits: copy.traits,
    report: TEAM_REPORT_COPY[team.id] || ['你把 ' + team.name + ' 推上总冠军，这份自信已经超过理性上限。', '系统建议：截图发群，看看谁先忍不住开喷。'],
    cta: '扫码测测你的冠军成分',
  };
}

function build(id: string, reason: string, effect: JudgeResult['effect'], champion?: Team | null, isHidden = false): JudgeResult {
  return {
    personality: HIDDEN_PERSONA_COPY[id] ? buildHiddenPersonality(id) : PERSONALITIES[id] || PERSONALITIES.DBPY,
    reason,
    effect,
    champion,
    isHidden,
  };
}

function buildHiddenPersonality(id: string): Personality {
  const copy = HIDDEN_PERSONA_COPY[id];
  return {
    id,
    code: copy.code,
    name: copy.name,
    title: copy.title,
    quote: copy.quote,
    cardType: 'species',
    danger: copy.danger,
    color: copy.color,
    avatar: copy.avatar,
    traits: copy.traits,
    report: copy.report,
    cta: copy.cta || '扫码暴露你的隐藏成分',
  };
}
