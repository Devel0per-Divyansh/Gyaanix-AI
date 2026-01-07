import { QuizQuestion } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle } from 'lucide-react';

interface QuizCardProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer: string | null;
  onSelectAnswer: (answer: string) => void;
  showResult?: boolean;
}

export function QuizCard({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onSelectAnswer,
  showResult = false,
}: QuizCardProps) {
  const options = Object.entries(question.options) as [string, string][];

  const getOptionClass = (optionKey: string) => {
    if (!showResult) {
      return selectedAnswer === optionKey ? 'selected' : '';
    }
    
    if (optionKey === question.correctAnswer) {
      return 'correct';
    }
    
    if (selectedAnswer === optionKey && optionKey !== question.correctAnswer) {
      return 'incorrect';
    }
    
    return '';
  };

  return (
    <div className="animate-slide-up">
      {/* Progress indicator */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-muted-foreground">
            Question {questionNumber} of {totalQuestions}
          </span>
          <span className="text-sm font-medium text-primary">
            {Math.round((questionNumber / totalQuestions) * 100)}%
          </span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full gradient-primary transition-all duration-500"
            style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <h2 className="text-xl font-display font-semibold text-foreground mb-6">
        {question.question}
      </h2>

      {/* Options */}
      <div className="space-y-3">
        {options.map(([key, value]) => (
          <button
            key={key}
            onClick={() => !showResult && onSelectAnswer(key)}
            disabled={showResult}
            className={cn(
              'quiz-option w-full text-left',
              getOptionClass(key)
            )}
          >
            <span className={cn(
              'flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold',
              'bg-muted text-muted-foreground',
              selectedAnswer === key && !showResult && 'bg-primary text-primary-foreground',
              showResult && key === question.correctAnswer && 'bg-success text-success-foreground',
              showResult && selectedAnswer === key && key !== question.correctAnswer && 'bg-destructive text-destructive-foreground'
            )}>
              {key}
            </span>
            <span className="flex-1">{value}</span>
            {showResult && key === question.correctAnswer && (
              <CheckCircle2 className="w-5 h-5 text-success" />
            )}
            {showResult && selectedAnswer === key && key !== question.correctAnswer && (
              <XCircle className="w-5 h-5 text-destructive" />
            )}
          </button>
        ))}
      </div>

      {/* Explanation (shown after submit) */}
      {showResult && (
        <div className="mt-6 p-4 rounded-xl bg-muted/50 border border-border">
          <p className="text-sm font-medium text-foreground mb-1">Explanation:</p>
          <p className="text-sm text-muted-foreground">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}
