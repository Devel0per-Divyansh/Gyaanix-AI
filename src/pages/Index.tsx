import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { 
  Brain, 
  Sparkles, 
  Target, 
  TrendingUp, 
  Zap,
  CheckCircle2,
  Sun,
  Moon
} from 'lucide-react';

const features = [
  {
    icon: <Sparkles className="w-6 h-6" />,
    title: 'AI-Generated Quizzes',
    description: 'Get personalized questions on any topic instantly',
  },
  {
    icon: <Target className="w-6 h-6" />,
    title: 'Adaptive Difficulty',
    description: 'Choose easy, medium, or hard to match your level',
  },
  {
    icon: <TrendingUp className="w-6 h-6" />,
    title: 'Track Progress',
    description: 'Monitor your learning journey with detailed analytics',
  },
  {
    icon: <Zap className="w-6 h-6" />,
    title: 'Burnout Prevention',
    description: 'Smart alerts to help you study sustainably',
  },
];

export default function Index() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (!loading && user) {
      navigate('/dashboard');
    }
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen gradient-subtle overflow-hidden">
      {/* Hero Section */}
      <div className="relative">
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 py-16 relative">
          {/* Header */}
          <header className="flex items-center justify-between mb-16">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
                <Brain className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl">Gyaanix AI</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="rounded-full"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </header>

          {/* Main Hero */}
          <div className="max-w-4xl mx-auto text-center py-12 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              Microsoft Imagine Cup 2026 - Education
            </div>
            
            <h1 className="text-5xl md:text-7xl font-display font-bold text-foreground leading-tight mb-6">
              Learn Smarter with{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                AI-Powered
              </span>{' '}
              Quizzes
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Generate personalized quiz questions on any topic, track your progress, 
              and get AI feedback to accelerate your learning journey.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={() => navigate('/auth')}
                className="gradient-primary text-primary-foreground hover:opacity-90 px-8 py-6 text-lg shadow-glow"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Start Learning Free
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => navigate('/auth')}
                className="px-8 py-6 text-lg"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-display font-bold text-foreground mb-4">
            Everything You Need to Excel
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Powered by cutting-edge AI to create a personalized learning experience
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="bg-card p-6 rounded-2xl border border-border hover:shadow-lg hover:-translate-y-1 transition-all duration-300 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="font-display font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-display font-bold text-foreground mb-4">
              How It Works
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Enter a Topic', desc: 'Type any subject you want to learn' },
              { step: '2', title: 'Take the Quiz', desc: 'Answer AI-generated questions' },
              { step: '3', title: 'Get Feedback', desc: 'Review your score and AI insights' },
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-12 h-12 rounded-full gradient-primary text-primary-foreground font-display font-bold text-xl flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto text-center gradient-primary rounded-3xl p-12 text-primary-foreground shadow-glow">
          <h2 className="text-3xl font-display font-bold mb-4">
            Ready to Boost Your Learning?
          </h2>
          <p className="opacity-90 mb-8 max-w-lg mx-auto">
            Join students who are learning smarter with AI-powered quizzes. 
            It's free to get started!
          </p>
          <Button 
            size="lg"
            onClick={() => navigate('/auth')}
            className="bg-primary-foreground text-primary hover:bg-primary-foreground/90 px-8"
          >
            <CheckCircle2 className="w-5 h-5 mr-2" />
            Get Started Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
        <p>Built by Divyansh Singh • NIT Jalandhar • Microsoft Imagine Cup 2026</p>
      </footer>
    </div>
  );
}
