export interface PersonalityArtAsset {
  personalityId: string;
  promptVersion: 'nano-banana-v4';
  promptKey: string;
  fileName: string;
  publicPath: string;
  player: string;
  team: string;
  notes?: string;
}

const baseTeamAsset = (teamId: string, slug: string, player: string, team: string): PersonalityArtAsset => ({
  personalityId: `BASE_${teamId}`,
  promptVersion: 'nano-banana-v4',
  promptKey: `BASE_${teamId}_${slug}`,
  fileName: `nbti-base-${slug}.png`,
  publicPath: `/assets/personality/nbti-base-${slug}.png`,
  player,
  team,
  notes: 'Base team result art. One playoff team maps to one active team star.',
});

export const BASE_TEAM_ART_ASSETS: Record<string, PersonalityArtAsset> = {
  BASE_OKC: baseTeamAsset('OKC', 'okc-thunder', 'Shai Gilgeous-Alexander', 'Oklahoma City Thunder'),
  BASE_PHX: baseTeamAsset('PHX', 'phoenix-suns', 'Devin Booker', 'Phoenix Suns'),
  BASE_SAS: baseTeamAsset('SAS', 'san-antonio-spurs', 'Victor Wembanyama', 'San Antonio Spurs'),
  BASE_POR: baseTeamAsset('POR', 'portland-trail-blazers', 'Scoot Henderson', 'Portland Trail Blazers'),
  BASE_DEN: baseTeamAsset('DEN', 'denver-nuggets', 'Nikola Jokić', 'Denver Nuggets'),
  BASE_MIN: baseTeamAsset('MIN', 'minnesota-timberwolves', 'Anthony Edwards', 'Minnesota Timberwolves'),
  BASE_LAL: baseTeamAsset('LAL', 'los-angeles-lakers', 'LeBron James', 'Los Angeles Lakers'),
  BASE_HOU: baseTeamAsset('HOU', 'houston-rockets', 'Kevin Durant', 'Houston Rockets'),
  BASE_DET: baseTeamAsset('DET', 'detroit-pistons', 'Cade Cunningham', 'Detroit Pistons'),
  BASE_ORL: baseTeamAsset('ORL', 'orlando-magic', 'Paolo Banchero', 'Orlando Magic'),
  BASE_BOS: baseTeamAsset('BOS', 'boston-celtics', 'Jaylen Brown', 'Boston Celtics'),
  BASE_PHI: baseTeamAsset('PHI', 'philadelphia-76ers', 'Joel Embiid', 'Philadelphia 76ers'),
  BASE_NYK: baseTeamAsset('NYK', 'new-york-knicks', 'Karl-Anthony Towns', 'New York Knicks'),
  BASE_ATL: baseTeamAsset('ATL', 'atlanta-hawks', 'Trae Young', 'Atlanta Hawks'),
  BASE_CLE: baseTeamAsset('CLE', 'cleveland-cavaliers', 'Donovan Mitchell', 'Cleveland Cavaliers'),
  BASE_TOR: baseTeamAsset('TOR', 'toronto-raptors', 'Scottie Barnes', 'Toronto Raptors'),
};

export const SECRET_ART_ASSETS: Record<string, PersonalityArtAsset> = {
  HIDDEN_LAKERS_GOAT: {
    personalityId: 'HIDDEN_LAKERS_GOAT',
    promptVersion: 'nano-banana-v4',
    promptKey: 'HIDDEN_LAKERS_GOAT_lebron_lakers',
    fileName: 'nbti-secret-lakers-goat.png',
    publicPath: '/assets/personality/nbti-secret-lakers-goat.png',
    player: 'LeBron James',
    team: 'Los Angeles Lakers',
    notes: 'Hidden bonus art for extreme Lakers / LeBron route.',
  },
  HIDDEN_ULTRA_LOYAL: {
    personalityId: 'HIDDEN_ULTRA_LOYAL',
    promptVersion: 'nano-banana-v4',
    promptKey: 'HIDDEN_ULTRA_LOYAL_loyal_star',
    fileName: 'nbti-secret-ultra-loyal.png',
    publicPath: '/assets/personality/nbti-secret-ultra-loyal.png',
    player: 'Generic loyal team star',
    team: 'Dynamic champion team',
    notes: 'Hidden long-press / one-team route. Visual can be team-agnostic but star-shaped, not fan-shaped.',
  },
  HIDDEN_PISTON_BELIEVER: {
    personalityId: 'HIDDEN_PISTON_BELIEVER',
    promptVersion: 'nano-banana-v4',
    promptKey: 'HIDDEN_PISTON_BELIEVER_cade_pistons',
    fileName: 'nbti-secret-piston-believer.png',
    publicPath: '/assets/personality/nbti-secret-piston-believer.png',
    player: 'Cade Cunningham',
    team: 'Detroit Pistons',
    notes: 'Hidden art for refusing to abandon Pistons belief.',
  },
  HIDDEN_BRACKET_ROBOT: {
    personalityId: 'HIDDEN_BRACKET_ROBOT',
    promptVersion: 'nano-banana-v4',
    promptKey: 'HIDDEN_BRACKET_ROBOT_jokic_nuggets',
    fileName: 'nbti-secret-bracket-robot.png',
    publicPath: '/assets/personality/nbti-secret-bracket-robot.png',
    player: 'Nikola Jokić',
    team: 'Denver Nuggets',
    notes: 'Hidden all-high-seed robot route.',
  },
  HIDDEN_HARDEN_REDEMPTION: {
    personalityId: 'HIDDEN_HARDEN_REDEMPTION',
    promptVersion: 'nano-banana-v4',
    promptKey: 'HIDDEN_HARDEN_REDEMPTION_harden_cavaliers',
    fileName: 'nbti-secret-harden-redemption.png',
    publicPath: '/assets/personality/nbti-secret-harden-redemption.png',
    player: 'James Harden',
    team: 'Cleveland Cavaliers',
    notes: 'Hidden Cavaliers champion / Harden redemption route.',
  },
  HIDDEN_WEMBY_ALIEN: {
    personalityId: 'HIDDEN_WEMBY_ALIEN',
    promptVersion: 'nano-banana-v4',
    promptKey: 'HIDDEN_WEMBY_ALIEN_wembanyama_spurs',
    fileName: 'nbti-secret-wemby-alien.png',
    publicPath: '/assets/personality/nbti-secret-wemby-alien.png',
    player: 'Victor Wembanyama',
    team: 'San Antonio Spurs',
    notes: 'Hidden Spurs champion / alien civilization route.',
  },
  HIDDEN_CHAOS_BRACKET: {
    personalityId: 'HIDDEN_CHAOS_BRACKET',
    promptVersion: 'nano-banana-v4',
    promptKey: 'HIDDEN_CHAOS_BRACKET_trae_hawks',
    fileName: 'nbti-secret-chaos-bracket.png',
    publicPath: '/assets/personality/nbti-secret-chaos-bracket.png',
    player: 'Trae Young',
    team: 'Atlanta Hawks',
    notes: 'Hidden many-underdogs chaos route.',
  },
  GIANNIS_RAGE: {
    personalityId: 'GIANNIS_RAGE',
    promptVersion: 'nano-banana-v4',
    promptKey: 'GIANNIS_RAGE_giannis_bucks',
    fileName: 'nbti-secret-giannis-bucks.png',
    publicPath: '/assets/personality/nbti-secret-giannis-bucks.png',
    player: 'Giannis Antetokounmpo',
    team: 'Milwaukee Bucks',
    notes: 'Hidden bonus art. Not part of the 16 standard NBTI personality slots.',
  },
};

const aliasArtAsset = (personalityId: string, target: PersonalityArtAsset, notes?: string): PersonalityArtAsset => ({
  ...target,
  personalityId,
  promptKey: `${personalityId}_alias_${target.promptKey}`,
  notes: notes || `Alias result art mapped to ${target.fileName}.`,
});

export const PERSONALITY_ART_ASSETS: Record<string, PersonalityArtAsset> = {
  GBDY: aliasArtAsset('GBDY', BASE_TEAM_ART_ASSETS.BASE_LAL),
  GBVY: aliasArtAsset('GBVY', BASE_TEAM_ART_ASSETS.BASE_HOU),
  GSVP: aliasArtAsset('GSVP', BASE_TEAM_ART_ASSETS.BASE_ORL),
  HBDY: aliasArtAsset('HBDY', SECRET_ART_ASSETS.HIDDEN_LAKERS_GOAT),
  HBPY: aliasArtAsset('HBPY', SECRET_ART_ASSETS.HIDDEN_CHAOS_BRACKET),
  HSDY: aliasArtAsset('HSDY', BASE_TEAM_ART_ASSETS.BASE_NYK),
  SBDY: aliasArtAsset('SBDY', BASE_TEAM_ART_ASSETS.BASE_HOU),
  SBVY: aliasArtAsset('SBVY', BASE_TEAM_ART_ASSETS.BASE_SAS),
  TKKK: aliasArtAsset('TKKK', BASE_TEAM_ART_ASSETS.BASE_MIN),
  DBDY: aliasArtAsset('DBDY', BASE_TEAM_ART_ASSETS.BASE_DEN),
  DBPY: aliasArtAsset('DBPY', BASE_TEAM_ART_ASSETS.BASE_ORL),
  DSPY: aliasArtAsset('DSPY', BASE_TEAM_ART_ASSETS.BASE_PHI),
  DSYV: aliasArtAsset('DSYV', BASE_TEAM_ART_ASSETS.BASE_TOR),
  HSPY: aliasArtAsset('HSPY', BASE_TEAM_ART_ASSETS.BASE_OKC),
  HSVP: aliasArtAsset('HSVP', SECRET_ART_ASSETS.HIDDEN_ULTRA_LOYAL),
  GBPY: aliasArtAsset('GBPY', BASE_TEAM_ART_ASSETS.BASE_PHX),
};

export const getSecretArtAsset = (secretId: string) => SECRET_ART_ASSETS[secretId];
export const getPersonalityArtAsset = (personalityId: string) => BASE_TEAM_ART_ASSETS[personalityId] || PERSONALITY_ART_ASSETS[personalityId] || SECRET_ART_ASSETS[personalityId];
