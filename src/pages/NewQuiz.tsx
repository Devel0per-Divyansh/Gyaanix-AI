import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Difficulty } from '@/lib/types';
import { 
  Brain, 
  ArrowLeft, 
  Sparkles, 
  Loader2,
  Zap,
  BookOpen,
  Trophy
} from 'lucide-react';
import { cn } from '@/lib/utils';

const difficulties: { value: Difficulty; label: string; description: string; icon: React.ReactNode }[] = [
  { 
    value: 'easy', 
    label: 'Easy', 
    description: 'Basic concepts & definitions',
    icon: <BookOpen className="w-5 h-5" />
  },
  { 
    value: 'medium', 
    label: 'Medium', 
    description: 'Application & analysis',
    icon: <Zap className="w-5 h-5" />
  },
  { 
    value: 'hard', 
    label: 'Hard', 
    description: 'Complex problems & edge cases',
    icon: <Trophy className="w-5 h-5" />
  },
];

const categories = [
  'General',
  'Science',
  'Mathematics',
  'History',
  'Technology',
  'Languages',
  'Arts',
  'Business',
  'Health',
  'Sports',
  'Custom'
];

export default function NewQuiz() {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [category, setCategory] = useState('General');
  const [customCategory, setCustomCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast({
        title: 'Topic Required',
        description: 'Please enter a topic for your quiz.',
        variant: 'destructive',
      });
      return;
    }

    if (!user) {
      navigate('/auth');
      return;
    }

    setLoading(true);

    try {
      // Call the edge function to generate quiz
      const { data, error: fnError } = await supabase.functions.invoke('generate-quiz', {
        body: { topic: topic.trim(), difficulty },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      const questions = data.questions;

      if (!questions || questions.length === 0) {
        throw new Error('No questions generated');
      }

      // Save quiz to database
      const finalCategory = category === 'Custom' ? customCategory.trim() || 'Custom' : category;
      const { data: quiz, error: dbError } = await supabase
        .from('quizzes')
        .insert({
          user_id: user.id,
          topic: topic.trim(),
          difficulty,
          category: finalCategory,
          questions,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      toast({
        title: 'Quiz Generated! 🎉',
        description: `${questions.length} questions ready for you.`,
      });

      navigate(`/quiz/${quiz.id}`);
    } catch (error) {
      console.error('Error generating quiz:', error);
      toast({
        title: 'Generation Failed',
        description: error instanceof Error ? error.message : 'Failed to generate quiz. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-subtle">
      {/* Header */}
      <header className="bg-card/80 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Brain className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="font-display font-bold text-lg">Create New Quiz</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="border-0 shadow-xl animate-fade-in">
          <CardHeader>
            <CardTitle className="text-2xl font-display">Generate AI Quiz</CardTitle>
            <CardDescription>
              Enter any topic and our AI will create personalized quiz questions for you.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Topic Input */}
            <div className="space-y-2">
              <Label htmlFor="topic" className="text-base font-medium">
                What do you want to learn about?
              </Label>
              <Input
                id="topic"
                placeholder="e.g., Recursion in DSA, Photosynthesis, World War II..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="text-lg py-6"
                disabled={loading}
              />
            </div>

            {/* Category Selection */}
            <div className="space-y-3">
              <div>
                <Label className="text-base font-medium">Category</Label>
                <p className="text-xs text-muted-foreground mt-1">*Add your own category using Custom</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    disabled={loading}
                    className={cn(
                      'px-4 py-2 rounded-full border transition-all duration-200 text-sm',
                      'hover:border-primary/50 hover:bg-primary/5',
                      category === cat 
                        ? 'border-primary bg-primary/10 text-primary font-medium' 
                        : 'border-border text-muted-foreground'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {category === 'Custom' && (
                <Input
                  placeholder="Enter custom category name..."
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  disabled={loading}
                  className="mt-2"
                />
              )}
            </div>

            {/* Difficulty Selection */}
            <div className="space-y-3">
              <Label className="text-base font-medium">Select Difficulty</Label>
              <div className="grid grid-cols-3 gap-3">
                {difficulties.map((d) => (
                  <button
                    key={d.value}
                    onClick={() => setDifficulty(d.value)}
                    disabled={loading}
                    className={cn(
                      'p-4 rounded-xl border-2 transition-all duration-200 text-left',
                      'hover:border-primary/50 hover:bg-primary/5',
                      difficulty === d.value 
                        ? 'border-primary bg-primary/10' 
                        : 'border-border'
                    )}
                  >
                    <div className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center mb-2',
                      difficulty === d.value ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                    )}>
                      {d.icon}
                    </div>
                    <p className="font-medium text-foreground">{d.label}</p>
                    <p className="text-xs text-muted-foreground mt-1">{d.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <Button
              size="lg"
              onClick={handleGenerate}
              disabled={loading || !topic.trim()}
              className="w-full gradient-primary text-primary-foreground hover:opacity-90 transition-opacity py-6 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Generating Questions...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Generate Quiz
                </>
              )}
            </Button>

            {loading && (
              <p className="text-center text-sm text-muted-foreground animate-pulse">
                Our AI is crafting personalized questions for you...
              </p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
