
export enum AnalysisStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface Player {
  id: string;
  name: string;
  weight: number;
}

export interface Matchup {
  id: string;
  fighter1: Player;
  fighter2: Player;
  weightClass: string;
  scheduledTime: string;
}

export interface RoundScore {
  round: number;
  fighterA: number;
  fighterB: number;
  justification: string;
}

export interface PunchStats {
  jabs: number;
  powerPunches: number;
  combinations: number;
}

export interface FighterAnalysis {
  name: string;
  corner: 'Blue' | 'Red';
  totalPoints: number;
  punchStats: PunchStats;
  technicalRating: number;
  defenseRating: number;
  staminaRating: number;
  highlights: string[];
}

export interface MatchAnalysis {
  boutId: string;
  tournamentStandard: string;
  matchSummary: string;
  fighterA: FighterAnalysis;
  fighterB: FighterAnalysis;
  roundByRound: RoundScore[];
  finalVerdict: string;
  refereeNotes: string[];
  safetyChecklist: {
    headgearSecure: boolean;
    fairPlayObserved: boolean;
    excessiveClinches: boolean;
    standingCountsNeeded: boolean;
  };
}
