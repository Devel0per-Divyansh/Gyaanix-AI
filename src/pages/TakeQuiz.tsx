import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { QuizCard } from '@/components/QuizCard';
import { ShareQuizDialog } from '@/components/ShareQuizDialog';
import { useToast } from '@/hooks/use-toast';
import { Quiz, QuizQuestion } from '@/lib/types';
import { 
  Brain, 
  ArrowLeft, 
  ArrowRight,
  Loader2,
  CheckCircle2,
  Home,
  Share2,
  ClipboardList,
  XCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function TakeQuiz() {
  const { quizId } = useParams<{ quizId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [results, setResults] = useState<{
    score: number;
    accuracy: number;
    feedback: string;
  } | null>(null);

  useEffect(() => {
    if (quizId) {
      fetchQuiz();
    }
  }, [quizId]);

  const fetchQuiz = async () => {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*')
        .eq('id', quizId)
        .single();

      if (error) throw error;
      
      // Parse the questions - they come as JSONB from Supabase
      const quizData = {
        ...data,
        questions: data.questions as unknown as QuizQuestion[]
      };
      
      setQuiz(quizData as Quiz);
    } catch (error) {
      console.error('Error fetching quiz:', error);
      toast({
        title: 'Error',
        description: 'Failed to load quiz.',
        variant: 'destructive',
      });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion]: answer,
    }));
  };

  const handleNext = () => {
    if (quiz && currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!quiz || !user) return;

    setSubmitting(true);

    try {
      // Calculate score
      let score = 0;
      const incorrectTopics: string[] = [];
      
      quiz.questions.forEach((q, index) => {
        if (answers[index] === q.correctAnswer) {
          score++;
        } else {
          // Extract a brief topic hint from the question
          const hint = q.question.substring(0, 50);
          incorrectTopics.push(hint);
        }
      });

      const accuracy = Math.round((score / quiz.questions.length) * 100);

      // Generate feedback
      const { data: feedbackData } = await supabase.functions.invoke('generate-feedback', {
        body: {
          topic: quiz.topic,
          score,
          totalQuestions: quiz.questions.length,
          incorrectTopics: incorrectTopics.slice(0, 3),
        },
      });

      const feedback = feedbackData?.feedback || `You scored ${score}/${quiz.questions.length}. Keep practicing!`;

      // Save attempt to database
      const { error: saveError } = await supabase
        .from('quiz_attempts')
        .insert({
          user_id: user.id,
          quiz_id: quiz.id,
          score,
          total_questions: quiz.questions.length,
          accuracy,
          feedback,
          answers,
        });

      if (saveError) throw saveError;

      setResults({ score, accuracy, feedback });
      setShowResults(true);
    } catch (error) {
      console.error('Error submitting quiz:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit quiz. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen gradient-subtle flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!quiz) {
    return null;
  }

  const currentQ = quiz.questions[currentQuestion];
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === quiz.questions.length;

  return (
    <div className="min-h-screen gradient-subtle">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg">{quiz.topic}</h1>
              <p className="text-xs text-muted-foreground capitalize">{quiz.difficulty} difficulty</p>
            </div>
          </div>
          <div className="text-sm text-muted-foreground">
            {answeredCount}/{quiz.questions.length} answered
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-3xl">
      {showResults ? (
          showAnalysis ? (
            /* Quiz Analysis View */
            <Card className="border-0 shadow-xl animate-scale-in">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-display font-bold">Quiz Analysis</h2>
                  <Button variant="outline" size="sm" onClick={() => setShowAnalysis(false)}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Results
                  </Button>
                </div>

                <div className="flex justify-center gap-6 mb-6 p-4 bg-muted/50 rounded-lg">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{results?.score}/{quiz.questions.length}</p>
                    <p className="text-xs text-muted-foreground">Score</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{results?.accuracy}%</p>
                    <p className="text-xs text-muted-foreground">Accuracy</p>
                  </div>
                </div>

                <ScrollArea className="h-[500px] pr-4">
                  <div className="space-y-6">
                    {quiz.questions.map((question, index) => {
                      const userAnswer = answers[index];
                      const isCorrect = userAnswer === question.correctAnswer;
                      
                      return (
                        <Card key={index} className={cn(
                          "border-2",
                          isCorrect ? "border-success/50 bg-success/5" : "border-destructive/50 bg-destructive/5"
                        )}>
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3 mb-4">
                              <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                                isCorrect ? "bg-success/20" : "bg-destructive/20"
                              )}>
                                {isCorrect ? (
                                  <CheckCircle2 className="w-5 h-5 text-success" />
                                ) : (
                                  <XCircle className="w-5 h-5 text-destructive" />
                                )}
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">Question {index + 1}</p>
                                <p className="font-medium">{question.question}</p>
                              </div>
                            </div>

                            <div className="ml-11 space-y-2">
                              {(['A', 'B', 'C', 'D'] as const).map((optKey) => {
                                const option = question.options[optKey];
                                const isUserAnswer = optKey === userAnswer;
                                const isCorrectAnswer = optKey === question.correctAnswer;
                                
                                return (
                                  <div
                                    key={optKey}
                                    className={cn(
                                      "p-3 rounded-lg text-sm",
                                      isCorrectAnswer && "bg-success/20 border border-success/50",
                                      isUserAnswer && !isCorrect && "bg-destructive/20 border border-destructive/50",
                                      !isCorrectAnswer && !isUserAnswer && "bg-muted/50"
                                    )}
                                  >
                                    <div className="flex items-center justify-between">
                                      <span><strong>{optKey}.</strong> {option}</span>
                                      <div className="flex gap-2">
                                        {isCorrectAnswer && (
                                          <span className="text-xs bg-success/20 text-success px-2 py-0.5 rounded">
                                            Correct Answer
                                          </span>
                                        )}
                                        {isUserAnswer && (
                                          <span className={cn(
                                            "text-xs px-2 py-0.5 rounded",
                                            isCorrect ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"
                                          )}>
                                            Your Answer
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          ) : (
            /* Results View */
            <Card className="border-0 shadow-xl animate-scale-in">
              <CardContent className="p-8 text-center">
                <div className={cn(
                  'w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center',
                  results && results.accuracy >= 80 ? 'bg-success/20' : 
                  results && results.accuracy >= 50 ? 'bg-warning/20' : 'bg-destructive/20'
                )}>
                  <CheckCircle2 className={cn(
                    'w-10 h-10',
                    results && results.accuracy >= 80 ? 'text-success' : 
                    results && results.accuracy >= 50 ? 'text-warning' : 'text-destructive'
                  )} />
                </div>

                <h2 className="text-3xl font-display font-bold mb-2">
                  Quiz Complete!
                </h2>

                <div className="flex justify-center gap-8 my-8">
                  <div>
                    <p className="text-4xl font-display font-bold text-primary">
                      {results?.score}/{quiz.questions.length}
                    </p>
                    <p className="text-sm text-muted-foreground">Score</p>
                  </div>
                  <div>
                    <p className="text-4xl font-display font-bold text-primary">
                      {results?.accuracy}%
                    </p>
                    <p className="text-sm text-muted-foreground">Accuracy</p>
                  </div>
                </div>

                <Card className="bg-muted/50 border border-border mb-8">
                  <CardContent className="p-4">
                    <p className="text-sm font-medium text-foreground mb-1">AI Feedback</p>
                    <p className="text-muted-foreground">{results?.feedback}</p>
                  </CardContent>
                </Card>

                <div className="flex gap-4 justify-center flex-wrap">
                  <Button variant="outline" onClick={() => navigate('/dashboard')}>
                    <Home className="w-4 h-4 mr-2" />
                    Dashboard
                  </Button>
                  <Button variant="secondary" onClick={() => setShowAnalysis(true)}>
                    <ClipboardList className="w-4 h-4 mr-2" />
                    Quiz Analysis
                  </Button>
                  <ShareQuizDialog 
                    quizId={quiz.id} 
                    isPublic={(quiz as any).is_public || false}
                  >
                    <Button variant="outline">
                      <Share2 className="w-4 h-4 mr-2" />
                      Share Quiz
                    </Button>
                  </ShareQuizDialog>
                  <Button onClick={() => navigate('/quiz/new')} className="gradient-primary text-primary-foreground">
                    New Quiz
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        ) : (
          /* Quiz View */
          <Card className="border-0 shadow-xl">
            <CardContent className="p-6 md:p-8">
              <QuizCard
                question={currentQ}
                questionNumber={currentQuestion + 1}
                totalQuestions={quiz.questions.length}
                selectedAnswer={answers[currentQuestion] || null}
                onSelectAnswer={handleSelectAnswer}
              />

              {/* Navigation */}
              <div className="flex justify-between mt-8 pt-6 border-t border-border">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentQuestion === 0}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Previous
                </Button>

                {currentQuestion === quiz.questions.length - 1 ? (
                  <Button
                    onClick={handleSubmit}
                    disabled={!allAnswered || submitting}
                    className="gradient-primary text-primary-foreground"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                    )}
                    Submit Quiz
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    disabled={!answers[currentQuestion]}
                  >
                    Next
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>

              {/* Question dots */}
              <div className="flex justify-center gap-2 mt-6">
                {quiz.questions.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentQuestion(index)}
                    className={cn(
                      'w-3 h-3 rounded-full transition-all',
                      index === currentQuestion ? 'bg-primary scale-125' :
                      answers[index] ? 'bg-primary/50' : 'bg-muted'
                    )}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
