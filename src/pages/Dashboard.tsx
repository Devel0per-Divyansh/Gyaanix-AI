import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { StatCard } from '@/components/StatCard';
import { QuizHistory } from '@/components/QuizHistory';
import { QuizReviewDialog } from '@/components/QuizReviewDialog';
import { Leaderboard } from '@/components/Leaderboard';
import { DashboardStats } from '@/lib/types';
import { 
  Brain, 
  Target, 
  TrendingUp, 
  AlertTriangle, 
  Plus, 
  LogOut,
  Loader2,
  BookOpen,
  Sparkles,
  User,
  Sun,
  Moon
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Dashboard() {
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [quizReviewOpen, setQuizReviewOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      // Fetch user profile to get name
      supabase
        .from('profiles')
        .select('name')
        .eq('id', user.id)
        .single()
        .then(({ data }) => {
          if (data?.name) {
            setUserName(data.name.split(' ')[0]); // Get first name
          }
        });
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      // Get all quiz attempts for the user
      const { data: attempts, error } = await supabase
        .from('quiz_attempts')
        .select('*')
        .eq('user_id', user?.id);

      if (error) throw error;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todayAttempts = attempts?.filter(a => 
        new Date(a.created_at) >= today
      ) || [];

      const totalQuizzes = attempts?.length || 0;
      const averageScore = attempts && attempts.length > 0
        ? Math.round(attempts.reduce((sum, a) => sum + Number(a.accuracy), 0) / attempts.length)
        : 0;
      const quizzesToday = todayAttempts.length;

      // Calculate burnout risk based on heuristics
      let burnoutRisk: 'Low' | 'Medium' | 'High' = 'Low';
      
      if (quizzesToday >= 5 && averageScore < 50) {
        burnoutRisk = 'High';
      } else if (quizzesToday >= 3) {
        burnoutRisk = 'Medium';
      }

      setStats({
        totalQuizzes,
        averageScore,
        quizzesToday,
        burnoutRisk,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen gradient-subtle flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const burnoutVariant = stats?.burnoutRisk === 'High' ? 'danger' 
    : stats?.burnoutRisk === 'Medium' ? 'warning' 
    : 'success';

  return (
    <div className="min-h-screen gradient-subtle">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-sm border-b border-border sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg">Gyaanix AI</h1>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="rounded-full"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigate('/profile')}>
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Welcome Section */}
        <div className="mb-8 animate-fade-in">
          <h2 className="text-3xl font-display font-bold text-foreground">
            Welcome back{userName ? `, ${userName}` : ''}!
          </h2>
          <p className="text-muted-foreground mt-1">
            Ready to learn something new today?
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Total Quizzes"
            value={stats?.totalQuizzes || 0}
            subtitle="Completed"
            icon={<BookOpen className="w-5 h-5" />}
            variant="primary"
            className="animate-slide-up"
          />
          <StatCard
            title="Average Score"
            value={`${stats?.averageScore || 0}%`}
            subtitle="Overall accuracy"
            icon={<Target className="w-5 h-5" />}
            className="animate-slide-up"
            style={{ animationDelay: '0.1s' } as any}
            onClick={() => setQuizReviewOpen(true)}
          />
          <StatCard
            title="Today's Progress"
            value={stats?.quizzesToday || 0}
            subtitle="Quizzes today"
            icon={<TrendingUp className="w-5 h-5" />}
            className="animate-slide-up"
            style={{ animationDelay: '0.2s' } as any}
          />
          <StatCard
            title="Burnout Risk"
            value={stats?.burnoutRisk || 'Low'}
            subtitle={stats?.burnoutRisk === 'High' ? 'Take a break!' : stats?.burnoutRisk === 'Medium' ? 'Pace yourself' : 'Keep going!'}
            icon={<AlertTriangle className="w-5 h-5" />}
            variant={burnoutVariant}
            className="animate-slide-up"
            style={{ animationDelay: '0.3s' } as any}
          />
        </div>

        {/* Let's Learn Card */}
        <Card 
          className="border-0 shadow-xl overflow-hidden animate-scale-in cursor-pointer hover:shadow-2xl transition-shadow"
          onClick={() => navigate('/learning')}
        >
          <div className="gradient-success p-6 text-primary-foreground">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-display font-bold mb-1">
                  Let's learn something new
                </h3>
                <p className="opacity-90 text-sm mb-4">
                  AI-powered study modes to help you master any topic
                </p>
                <Button 
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('/learning');
                  }}
                  className="bg-primary-foreground text-success hover:bg-primary-foreground/90"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Start Learning
                </Button>
              </div>
              <div className="hidden md:block">
                <Brain className="w-20 h-20 opacity-20" />
              </div>
            </div>
          </div>
        </Card>

        {/* Start Quiz Card */}
        <Card className="border-0 shadow-xl overflow-hidden animate-scale-in mt-4">
          <div className="gradient-primary p-8 text-primary-foreground">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-2xl font-display font-bold mb-2">
                  Ready for a Challenge?
                </h3>
                <p className="opacity-90 mb-6 max-w-md">
                  Generate AI-powered quiz questions on any topic. Choose your difficulty and test your knowledge!
                </p>
                <Button 
                  size="lg"
                  onClick={() => navigate('/quiz/new')}
                  className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Start New Quiz
                </Button>
              </div>
              <div className="hidden md:block">
                <Sparkles className="w-24 h-24 opacity-20" />
              </div>
            </div>
          </div>
        </Card>

        {/* Tips Section */}
        {stats?.burnoutRisk !== 'Low' && (
          <Card className={cn(
            'mt-6 border-2',
            stats?.burnoutRisk === 'High' ? 'border-destructive/50 bg-destructive/5' : 'border-warning/50 bg-warning/5'
          )}>
            <CardHeader className="pb-2">
              <CardTitle className={cn(
                'text-lg font-display flex items-center gap-2',
                stats?.burnoutRisk === 'High' ? 'text-destructive' : 'text-warning'
              )}>
                <AlertTriangle className="w-5 h-5" />
                {stats?.burnoutRisk === 'High' ? 'Time for a Break!' : 'Pacing Reminder'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {stats?.burnoutRisk === 'High' 
                  ? "You've been studying hard today with declining scores. Taking breaks actually improves learning retention. Consider a 15-minute rest, then come back refreshed!"
                  : "You're on a roll! Just remember that quality beats quantity. Make sure you're fully understanding each topic before moving on."}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Quiz History & Leaderboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {user && <QuizHistory userId={user.id} />}
          <Leaderboard currentUserId={user?.id} />
        </div>

        {/* Quiz Review Dialog */}
        {user && (
          <QuizReviewDialog
            open={quizReviewOpen}
            onOpenChange={setQuizReviewOpen}
            userId={user.id}
          />
        )}
      </main>
    </div>
  );
}
