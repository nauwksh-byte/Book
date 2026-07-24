export type SectionId =
  | 'landing'
  | 'story'
  | 'balloons'
  | 'cake'
  | 'kindness'
  | 'special'
  | 'letter'
  | 'activities'
  | 'secretsurprise'
  | 'finale';

export interface StoryPage {
  emoji: string;
  title: string;
  subtitle: string;
  bgColor: string;
}

export interface Balloon {
  id: number;
  color: string;
  x: number; // percentage from left (5% to 95%)
  y: number; // percentage from bottom (starts off-screen)
  speed: number;
  size: number;
  popped: boolean;
  message: string;
}

export interface FlipCardData {
  title: string;
  emoji: string;
  description: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  fact: string;
}

export interface ActivityStatus {
  wheel: boolean;
  puzzle: boolean;
  challenges: boolean;
  quiz: boolean;
  emojicatch: boolean;
  gifthunt: boolean;
}
