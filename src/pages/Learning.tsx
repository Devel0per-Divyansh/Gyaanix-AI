import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Difficulty } from '@/lib/types';
import { 
  Brain, 
  ArrowLeft, 
  Sparkles, 
  Loader2,
  Zap,
  BookOpen,
  Trophy,
  Globe,
  Video,
  MoreHorizontal,
  Send,
  ExternalLink,
  History,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';

const difficulties: { value: Difficulty; label: string; description: string; icon: React.ReactNode }[] = [
  { 
    value: 'easy', 
    label: 'Easy', 
    description: 'Basic concepts',
    icon: <BookOpen className="w-5 h-5" />
  },
  { 
    value: 'medium', 
    label: 'Medium', 
    description: 'Application',
    icon: <Zap className="w-5 h-5" />
  },
  { 
    value: 'hard', 
    label: 'Hard', 
    description: 'Advanced',
    icon: <Trophy className="w-5 h-5" />
  },
];

interface StudySession {
  id: string;
  topic: string;
  content: string | null;
  session_type: string;
  created_at: string;
}

export default function Learning() {
  const [activeTab, setActiveTab] = useState('topic');
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Topic Study State
  const [topicInput, setTopicInput] = useState('');
  const [topicResponse, setTopicResponse] = useState('');
  const [topicLoading, setTopicLoading] = useState(false);

  // New Quiz State
  const [quizTopic, setQuizTopic] = useState('');
  const [quizDifficulty, setQuizDifficulty] = useState<Difficulty>('medium');
  const [quizCount, setQuizCount] = useState(5);
  const [quizCategory, setQuizCategory] = useState('General');
  const [customCategory, setCustomCategory] = useState('');
  const [quizLoading, setQuizLoading] = useState(false);

  const categories = ['General', 'Science', 'Mathematics', 'History', 'Technology', 'Languages', 'Arts', 'Business', 'Health', 'Sports', 'Custom'];

  // Online Study State
  const [onlineQuery, setOnlineQuery] = useState('');
  const [onlineResults, setOnlineResults] = useState<Array<{ title: string; url: string; snippet: string }>>([]);
  const [onlineLoading, setOnlineLoading] = useState(false);

  // Video Study State
  const [videoQuery, setVideoQuery] = useState('');
  const [videoResults, setVideoResults] = useState<Array<{ title: string; url: string; thumbnail: string }>>([]);
  const [videoLoading, setVideoLoading] = useState(false);

  // History State
  const [history, setHistory] = useState<StudySession[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user, activeTab]);

  const fetchHistory = async () => {
    if (!user) return;
    
    const sessionType = activeTab === 'topic' ? 'topic_study' 
      : activeTab === 'online' ? 'online_study' 
      : activeTab === 'video' ? 'video_study' 
      : null;

    if (!sessionType) return;

    const { data } = await supabase
      .from('study_sessions')
      .select('*')
      .eq('user_id', user.id)
      .eq('session_type', sessionType)
      .order('created_at', { ascending: false })
      .limit(20);

    if (data) {
      setHistory(data);
    }
  };

  const saveSession = async (type: string, topic: string, content?: string) => {
    if (!user) return;
    
    await supabase.from('study_sessions').insert({
      user_id: user.id,
      session_type: type,
      topic,
      content,
    });
    
    fetchHistory();
  };

  // Topic Study Handler
  const handleTopicStudy = async () => {
    if (!topicInput.trim()) {
      toast({ title: 'Please enter a topic', variant: 'destructive' });
      return;
    }

    setTopicLoading(true);
    setTopicResponse('');

    try {
      const { data, error } = await supabase.functions.invoke('generate-feedback', {
        body: { 
          topic: topicInput.trim(),
          type: 'study'
        },
      });

      if (error) throw error;
      
      const response = data?.feedback || 'Unable to generate content. Please try again.';
      setTopicResponse(response);
      await saveSession('topic_study', topicInput.trim(), response);
    } catch (error) {
      console.error('Error:', error);
      toast({ 
        title: 'Error', 
        description: 'Failed to generate study content',
        variant: 'destructive' 
      });
    } finally {
      setTopicLoading(false);
    }
  };

  // New Quiz Handler
  const handleNewQuiz = async () => {
    if (!quizTopic.trim()) {
      toast({ title: 'Please enter a topic', variant: 'destructive' });
      return;
    }

    if (!user) {
      navigate('/auth');
      return;
    }

    setQuizLoading(true);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('generate-quiz', {
        body: { topic: quizTopic.trim(), difficulty: quizDifficulty, count: quizCount },
      });

      if (fnError) throw fnError;
      if (data.error) throw new Error(data.error);

      const questions = data.questions;

      if (!questions || questions.length === 0) {
        throw new Error('No questions generated');
      }

      const finalCategory = quizCategory === 'Custom' ? customCategory.trim() || 'Custom' : quizCategory;
      
      const { data: quiz, error: dbError } = await supabase
        .from('quizzes')
        .insert({
          user_id: user.id,
          topic: quizTopic.trim(),
          difficulty: quizDifficulty,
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
        description: error instanceof Error ? error.message : 'Failed to generate quiz.',
        variant: 'destructive',
      });
    } finally {
      setQuizLoading(false);
    }
  };

  // Online Study Handler
  const handleOnlineSearch = async () => {
    if (!onlineQuery.trim()) {
      toast({ title: 'Please enter a search query', variant: 'destructive' });
      return;
    }

    setOnlineLoading(true);
    setOnlineResults([]);

    try {
      // Simulate search results (in real implementation, integrate with search API)
      const mockResults = [
        { 
          title: `${onlineQuery} - Wikipedia`,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(onlineQuery)}`,
          snippet: `Learn everything about ${onlineQuery} from the free encyclopedia.`
        },
        { 
          title: `${onlineQuery} Tutorial - GeeksforGeeks`,
          url: `https://www.geeksforgeeks.org/${encodeURIComponent(onlineQuery.toLowerCase().replace(/\s+/g, '-'))}`,
          snippet: `A comprehensive tutorial on ${onlineQuery} with examples and explanations.`
        },
        { 
          title: `${onlineQuery} Guide - MDN Web Docs`,
          url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(onlineQuery)}`,
          snippet: `Documentation and guides for ${onlineQuery}.`
        },
      ];

      setOnlineResults(mockResults);
      await saveSession('online_study', onlineQuery.trim());
    } catch (error) {
      toast({ title: 'Search failed', variant: 'destructive' });
    } finally {
      setOnlineLoading(false);
    }
  };

  // Video Study Handler
  const handleVideoSearch = async () => {
    if (!videoQuery.trim()) {
      toast({ title: 'Please enter a search query', variant: 'destructive' });
      return;
    }

    setVideoLoading(true);
    setVideoResults([]);

    try {
      // Simulate video results (in real implementation, integrate with YouTube API)
      const mockVideos = [
        { 
          title: `${videoQuery} - Complete Tutorial`,
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(videoQuery + ' tutorial')}`,
          thumbnail: 'https://via.placeholder.com/320x180?text=Video+1'
        },
        { 
          title: `Learn ${videoQuery} in 10 Minutes`,
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(videoQuery + ' explained')}`,
          thumbnail: 'https://via.placeholder.com/320x180?text=Video+2'
        },
        { 
          title: `${videoQuery} for Beginners`,
          url: `https://www.youtube.com/results?search_query=${encodeURIComponent(videoQuery + ' for beginners')}`,
          thumbnail: 'https://via.placeholder.com/320x180?text=Video+3'
        },
      ];

      setVideoResults(mockVideos);
      await saveSession('video_study', videoQuery.trim());
    } catch (error) {
      toast({ title: 'Search failed', variant: 'destructive' });
    } finally {
      setVideoLoading(false);
    }
  };

  const HistorySheet = () => (
    <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Study History
          </SheetTitle>
          <SheetDescription>
            Your recent {activeTab === 'topic' ? 'topic studies' : activeTab === 'online' ? 'web searches' : 'video searches'}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[calc(100vh-120px)] mt-4">
          {history.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No history yet</p>
          ) : (
            <div className="space-y-3">
              {history.map((session) => (
                <Card key={session.id} className="p-3">
                  <p className="font-medium text-sm">{session.topic}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(session.created_at).toLocaleDateString()}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );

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
            <h1 className="font-display font-bold text-lg">Learning Hub</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Card className="border-0 shadow-xl animate-fade-in">
          <CardHeader>
            <CardTitle className="text-2xl font-display">Choose Your Learning Mode</CardTitle>
            <CardDescription>
              Select how you want to learn today
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-6">
                <TabsTrigger value="topic" className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 hidden sm:block" />
                  <span>Topic Study</span>
                </TabsTrigger>
                <TabsTrigger value="quiz" className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 hidden sm:block" />
                  <span>New Quiz</span>
                </TabsTrigger>
                <TabsTrigger value="online" className="flex items-center gap-2">
                  <Globe className="w-4 h-4 hidden sm:block" />
                  <span>Website</span>
                </TabsTrigger>
                <TabsTrigger value="video" className="flex items-center gap-2">
                  <Video className="w-4 h-4 hidden sm:block" />
                  <span>Video</span>
                </TabsTrigger>
              </TabsList>

              {/* Topic Study Tab */}
              <TabsContent value="topic" className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-medium">AI Topic Tutor</Label>
                  <Button variant="ghost" size="sm" onClick={() => setHistoryOpen(true)}>
                    <MoreHorizontal className="w-4 h-4 mr-1" />
                    History
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Enter any topic and AI will teach you about it in a clear, structured way.
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g., Photosynthesis, Machine Learning, French Revolution..."
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    disabled={topicLoading}
                    onKeyDown={(e) => e.key === 'Enter' && handleTopicStudy()}
                  />
                  <Button onClick={handleTopicStudy} disabled={topicLoading}>
                    {topicLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </div>
                {topicResponse && (
                  <Card className="bg-muted/50 p-4 mt-4">
                    <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                      {topicResponse}
                    </div>
                  </Card>
                )}
              </TabsContent>

              {/* New Quiz Tab */}
              <TabsContent value="quiz" className="space-y-4">
                <Label className="text-base font-medium">Generate AI Quiz</Label>
                <p className="text-sm text-muted-foreground">
                  Create a custom quiz on any topic with your preferred difficulty.
                </p>
                
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm">Topic</Label>
                    <Input
                      placeholder="e.g., Recursion in DSA, World War II..."
                      value={quizTopic}
                      onChange={(e) => setQuizTopic(e.target.value)}
                      disabled={quizLoading}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-sm">Category</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setQuizCategory(cat)}
                          disabled={quizLoading}
                          className={cn(
                            'px-3 py-1.5 rounded-full border transition-all text-sm',
                            quizCategory === cat 
                              ? 'border-primary bg-primary/10 text-primary font-medium' 
                              : 'border-border text-muted-foreground hover:border-primary/50'
                          )}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    {quizCategory === 'Custom' && (
                      <Input
                        placeholder="Enter custom category name..."
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        disabled={quizLoading}
                        className="mt-2"
                      />
                    )}
                  </div>

                  <div>
                    <Label className="text-sm">Number of Questions</Label>
                    <div className="flex gap-2 mt-1">
                      {[5, 10, 15, 20].map((num) => (
                        <button
                          key={num}
                          onClick={() => setQuizCount(num)}
                          disabled={quizLoading}
                          className={cn(
                            'px-4 py-2 rounded-lg border transition-all text-sm',
                            quizCount === num 
                              ? 'border-primary bg-primary/10 text-primary font-medium' 
                              : 'border-border text-muted-foreground hover:border-primary/50'
                          )}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm">Difficulty</Label>
                    <div className="grid grid-cols-3 gap-2 mt-1">
                      {difficulties.map((d) => (
                        <button
                          key={d.value}
                          onClick={() => setQuizDifficulty(d.value)}
                          disabled={quizLoading}
                          className={cn(
                            'p-3 rounded-xl border-2 transition-all text-center',
                            quizDifficulty === d.value 
                              ? 'border-primary bg-primary/10' 
                              : 'border-border hover:border-primary/50'
                          )}
                        >
                          <div className="flex justify-center mb-1">
                            {d.icon}
                          </div>
                          <p className="font-medium text-sm">{d.label}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={handleNewQuiz}
                    disabled={quizLoading || !quizTopic.trim()}
                    className="w-full gradient-primary text-primary-foreground"
                  >
                    {quizLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Generate Quiz
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>

              {/* Online Study Tab */}
              <TabsContent value="online" className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-medium">Web Search</Label>
                  <Button variant="ghost" size="sm" onClick={() => setHistoryOpen(true)}>
                    <MoreHorizontal className="w-4 h-4 mr-1" />
                    History
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Search top educational websites for your topic.
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Search any topic..."
                    value={onlineQuery}
                    onChange={(e) => setOnlineQuery(e.target.value)}
                    disabled={onlineLoading}
                    onKeyDown={(e) => e.key === 'Enter' && handleOnlineSearch()}
                  />
                  <Button onClick={handleOnlineSearch} disabled={onlineLoading}>
                    {onlineLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                  </Button>
                </div>
                {onlineResults.length > 0 && (
                  <div className="space-y-3 mt-4">
                    {onlineResults.map((result, index) => (
                      <a
                        key={index}
                        href={result.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-medium text-primary">{result.title}</p>
                            <p className="text-sm text-muted-foreground mt-1">{result.snippet}</p>
                          </div>
                          <ExternalLink className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Video Study Tab */}
              <TabsContent value="video" className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base font-medium">Video Search</Label>
                  <Button variant="ghost" size="sm" onClick={() => setHistoryOpen(true)}>
                    <MoreHorizontal className="w-4 h-4 mr-1" />
                    History
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Find educational videos from YouTube and other platforms.
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Search for videos..."
                    value={videoQuery}
                    onChange={(e) => setVideoQuery(e.target.value)}
                    disabled={videoLoading}
                    onKeyDown={(e) => e.key === 'Enter' && handleVideoSearch()}
                  />
                  <Button onClick={handleVideoSearch} disabled={videoLoading}>
                    {videoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4" />}
                  </Button>
                </div>
                {videoResults.length > 0 && (
                  <div className="space-y-3 mt-4">
                    {videoResults.map((video, index) => (
                      <a
                        key={index}
                        href={video.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-4 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-10 bg-muted rounded flex items-center justify-center">
                            <Video className="w-6 h-6 text-muted-foreground" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-primary">{video.title}</p>
                          </div>
                          <ExternalLink className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>

      <HistorySheet />
    </div>
  );
}
