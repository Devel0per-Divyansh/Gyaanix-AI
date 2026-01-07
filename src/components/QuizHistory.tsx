import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, Calendar, Target, ArrowRight, BookOpen } from 'lucide-react';
import { format } from 'date-fns';

interface QuizAttempt {
  id: string;
  quiz_id: string;
  score: number;
  total_questions: number;
  accuracy: number;
  created_at: string;
  quiz?: {
    topic: string;
    difficulty: string;
    category: string;
  };
}

interface QuizHistoryProps {
  userId: string;
  limit?: number;
}

export function QuizHistory({ userId, limit = 5 }: QuizHistoryProps) {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, [userId]);

  const fetchHistory = async () => {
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
          quizzes (
            topic,
            difficulty,
            category
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      
      // Transform the data to match our interface
      const transformed = (data || []).map(item => ({
        ...item,
        quiz: item.quizzes as QuizAttempt['quiz']
      }));
      
      setAttempts(transformed);
    } catch (error) {
      console.error('Error fetching quiz history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (accuracy: number) => {
    if (accuracy >= 80) return 'bg-success/10 text-success border-success/20';
    if (accuracy >= 60) return 'bg-warning/10 text-warning border-warning/20';
    return 'bg-destructive/10 text-destructive border-destructive/20';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy': return 'bg-success/10 text-success';
      case 'medium': return 'bg-warning/10 text-warning';
      case 'hard': return 'bg-destructive/10 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (loading) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-6 bg-muted rounded w-1/3"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-16 bg-muted rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (attempts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-display flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            Quiz History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No quizzes taken yet</p>
            <Button 
              variant="link" 
              className="mt-2"
              onClick={() => navigate('/quiz/new')}
            >
              Take your first quiz
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-display flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          Quiz History
        </CardTitle>
        {attempts.length >= limit && (
          <Button variant="ghost" size="sm" onClick={() => navigate('/history')}>
            View All
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] pr-4">
          <div className="space-y-3">
            {attempts.map((attempt) => (
              <div
                key={attempt.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => navigate(`/quiz/${attempt.quiz_id}`)}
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
                  <div className={`flex items-center gap-1 px-3 py-1 rounded-full border ${getScoreColor(attempt.accuracy)}`}>
                    <Target className="w-3 h-3" />
                    <span className="font-semibold">{Math.round(attempt.accuracy)}%</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {attempt.score}/{attempt.total_questions}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
