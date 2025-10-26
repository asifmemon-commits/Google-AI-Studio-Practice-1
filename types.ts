
export interface Question {
  num1: number;
  num2: number;
  answer: number;
}

export type GameState = 'start' | 'playing' | 'finished';
