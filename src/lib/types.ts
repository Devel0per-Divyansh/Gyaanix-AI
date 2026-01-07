export interface QuizQuestion {
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface Quiz {
  id: string;
  user_id: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: QuizQuestion[];
  created_at: string;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  quiz_id: string;
  score: number;
  total_questions: number;
  accuracy: number;
  feedback: string | null;
  answers: Record<number, string> | null;
  created_at: string;
}

export interface DashboardStats {
  totalQuizzes: number;
  averageScore: number;
  quizzesToday: number;
  burnoutRisk: 'Low' | 'Medium' | 'High';
}

export type Difficulty = 'easy' | 'medium' | 'hard';
