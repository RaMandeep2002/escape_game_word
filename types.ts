
export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export enum GameStatus {
  START = 'START',
  PLAYING = 'PLAYING',
  WON = 'WON',
  LOST = 'LOST',
  LOADING = 'LOADING',
  QUIT = 'QUIT',
  TIME_EXPIRED = 'TIME_EXPIRED'
}

export interface WordDetails {
  word: string;
  hint: string;
  definition: string;
  nounExample: string;
  pronounExample: string; 
  adjectiveExample: string;
}

export interface GameState {
  status: GameStatus;
  difficulty: Difficulty;
  wordDetails: WordDetails | null;
  guessedLetters: string[];
  mistakes: number;
  score: number;
  consecutiveWins: number;
  timeLeft: number;
}
