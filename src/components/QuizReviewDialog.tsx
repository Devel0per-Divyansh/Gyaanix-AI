import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  Target, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  ArrowLeft, 
  BookOpen,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface QuizAttemptDetail {
  id: string;
  quiz_id: string;
  score: number;
  total_questions: number;
  accuracy: number;
  created_at: string;
  answers: Record<number, string> | null;
  quiz?: {
    topic: string;
    difficulty: string;
    category: string;
    questions: Array<{
      question: string;
      options: string[];
      correctAnswer: string;
    }>;
  };
}

interface QuizReviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
}

export function QuizReviewDialog({ open, onOpenChange, userId }: QuizReviewDialogProps) {
  const [attempts, setAttempts] = useState<QuizAttemptDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAttempt, setSelectedAttempt] = useState<QuizAttemptDetail | null>(null);

  useEffect(() => {
    if (open) {
      fetchAttempts();
    }
  }, [open, userId]);

  const fetchAttempts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('quiz_attempts')
        .select(`
          id,
          quiz_id,
          score,
          total_questions,
          accuracy,
          created_at,
          answers,
          quizzes (
            topic,
            difficulty,
            category,
            questions
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const transformed = (data || []).map(item => ({
        ...item,
        answers: item.answers as Record<number, string> | null,
        quiz: item.quizzes as QuizAttemptDetail['quiz']
      }));
      
      setAttempts(transformed);
    } catch (error) {
      console.error('Error fetching quiz attempts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (accuracy: number) => {
    if (accuracy >= 80) return 'text-success';
    if (accuracy >= 60) return 'text-warning';
    return 'text-destructive';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'bg-success/10 text-success';
      case 'medium': return 'bg-warning/10 text-warning';
      case 'hard': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const handleBack = () => {
    setSelectedAttempt(null);
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      setSelectedAttempt(null);
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {selectedAttempt ? (
              <>
                <Button variant="ghost" size="icon" onClick={handleBack} className="h-8 w-8">
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                <span>Quiz Review: {selectedAttempt.quiz?.topic}</span>
              </>
            ) : (
              <>
                <Target className="w-5 h-5 text-primary" />
                <span>Quiz History</span>
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : selectedAttempt ? (
          <ScrollArea className="h-[60vh] pr-4">
            {/* Score Summary */}
            <div className="mb-6 p-4 rounded-lg bg-muted/50 border border-border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Badge className={getDifficultyColor(selectedAttempt.quiz?.difficulty || '')}>
                    {selectedAttempt.quiz?.difficulty}
                  </Badge>
                  {selectedAttempt.quiz?.category && (
                    <Badge variant="outline">{selectedAttempt.quiz.category}</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  {format(new Date(selectedAttempt.created_at), 'MMM d, yyyy h:mm a')}
                </div>
              </div>
              <div className="flex items-center gap-4 mt-3">
                <div className={cn("text-3xl font-bold", getScoreColor(selectedAttempt.accuracy))}>
                  {Math.round(selectedAttempt.accuracy)}%
                </div>
                <div className="text-muted-foreground">
                  {selectedAttempt.score} out of {selectedAttempt.total_questions} correct
                </div>
              </div>
            </div>

            {/* Questions Review */}
            <div className="space-y-4">
              {selectedAttempt.quiz?.questions.map((question, index) => {
                const userAnswer = selectedAttempt.answers?.[index];
                const isCorrect = userAnswer === question.correctAnswer;
                
                return (
                  <Card key={index} className={cn(
                    "p-4 border-2",
                    isCorrect ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"
                  )}>
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "mt-0.5 p-1 rounded-full",
                        isCorrect ? "bg-success/20" : "bg-destructive/20"
                      )}>
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-success" />
                        ) : (
                          <XCircle className="w-4 h-4 text-destructive" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium mb-3">
                          <span className="text-muted-foreground">Q{index + 1}.</span> {question.question}
                        </p>
                        
                        <div className="space-y-2">
                          {question.options.map((option, optIndex) => {
                            const isUserAnswer = option === userAnswer;
                            const isCorrectOption = option === question.correctAnswer;
                            
                            return (
                              <div
                                key={optIndex}
                                className={cn(
                                  "px-3 py-2 rounded-md text-sm border",
                                  isCorrectOption && "bg-success/20 border-success text-success-foreground",
                                  isUserAnswer && !isCorrectOption && "bg-destructive/20 border-destructive text-destructive-foreground",
                                  !isUserAnswer && !isCorrectOption && "bg-muted/50 border-border text-muted-foreground"
                                )}
                              >
                                <div className="flex items-center justify-between">
                                  <span>{option}</span>
                                  {isCorrectOption && (
                                    <Badge variant="secondary" className="bg-success/30 text-success text-xs">
                                      Correct Answer
                                    </Badge>
                                  )}
                                  {isUserAnswer && !isCorrectOption && (
                                    <Badge variant="secondary" className="bg-destructive/30 text-destructive text-xs">
                                      Your Answer
                                    </Badge>
                                  )}
                                  {isUserAnswer && isCorrectOption && (
                                    <Badge variant="secondary" className="bg-success/30 text-success text-xs">
                                      Your Answer ✓
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </ScrollArea>
        ) : attempts.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No quizzes taken yet</p>
          </div>
        ) : (
          <ScrollArea className="h-[60vh] pr-4">
            <div className="space-y-3">
              {attempts.map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedAttempt(attempt)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium truncate">
                        {attempt.quiz?.topic || 'Unknown Topic'}
                      </h4>
                      {attempt.quiz?.category && (
                        <Badge variant="outline" className="text-xs">
                          {attempt.quiz.category}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(new Date(attempt.created_at), 'MMM d, yyyy')}
                      </span>
                      {attempt.quiz?.difficulty && (
                        <Badge className={getDifficultyColor(attempt.quiz.difficulty)} variant="secondary">
                          {attempt.quiz.difficulty}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={cn("text-xl font-bold", getScoreColor(attempt.accuracy))}>
                      {Math.round(attempt.accuracy)}%
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {attempt.score}/{attempt.total_questions}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
