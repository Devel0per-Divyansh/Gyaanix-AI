import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Share2, Copy, Check, Link2, Globe, Lock } from 'lucide-react';

interface ShareQuizDialogProps {
  quizId: string;
  isPublic: boolean;
  onVisibilityChange?: (isPublic: boolean) => void;
  children?: React.ReactNode;
}

export function ShareQuizDialog({ 
  quizId, 
  isPublic: initialIsPublic, 
  onVisibilityChange,
  children 
}: ShareQuizDialogProps) {
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [copied, setCopied] = useState(false);
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();

  const shareUrl = `${window.location.origin}/quiz/${quizId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: 'Link Copied!',
        description: 'Quiz link has been copied to clipboard',
      });
    } catch (error) {
      toast({
        title: 'Failed to copy',
        description: 'Please copy the link manually',
        variant: 'destructive'
      });
    }
  };

  const handleVisibilityToggle = async (checked: boolean) => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('quizzes')
        .update({ is_public: checked })
        .eq('id', quizId);

      if (error) throw error;

      setIsPublic(checked);
      onVisibilityChange?.(checked);
      
      toast({
        title: checked ? 'Quiz is now public' : 'Quiz is now private',
        description: checked 
          ? 'Anyone with the link can take this quiz'
          : 'Only you can access this quiz',
      });
    } catch (error) {
      console.error('Error updating quiz visibility:', error);
      toast({
        title: 'Error',
        description: 'Failed to update quiz visibility',
        variant: 'destructive'
      });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" size="sm">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            <Share2 className="w-5 h-5 text-primary" />
            Share Quiz
          </DialogTitle>
          <DialogDescription>
            Share this quiz with friends or make it public
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Visibility Toggle */}
          <div className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-3">
              {isPublic ? (
                <Globe className="w-5 h-5 text-success" />
              ) : (
                <Lock className="w-5 h-5 text-muted-foreground" />
              )}
              <div>
                <Label htmlFor="public-toggle" className="font-medium">
                  {isPublic ? 'Public Quiz' : 'Private Quiz'}
                </Label>
                <p className="text-sm text-muted-foreground">
                  {isPublic 
                    ? 'Anyone with the link can take this quiz'
                    : 'Only you can access this quiz'}
                </p>
              </div>
            </div>
            <Switch
              id="public-toggle"
              checked={isPublic}
              onCheckedChange={handleVisibilityToggle}
              disabled={updating}
            />
          </div>

          {/* Share Link */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Link2 className="w-4 h-4" />
              Quiz Link
            </Label>
            <div className="flex gap-2">
              <Input
                value={shareUrl}
                readOnly
                className="font-mono text-sm"
              />
              <Button
                variant="secondary"
                size="icon"
                onClick={handleCopy}
                className="flex-shrink-0"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-success" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </Button>
            </div>
            {!isPublic && (
              <p className="text-xs text-muted-foreground">
                Note: Others won't be able to access this quiz until you make it public
              </p>
            )}
          </div>

          {/* Social Share Buttons */}
          {isPublic && (
            <div className="space-y-2">
              <Label>Share on</Label>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => window.open(
                    `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent('Check out this quiz!')}`,
                    '_blank'
                  )}
                >
                  Twitter/X
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => window.open(
                    `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
                    '_blank'
                  )}
                >
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => window.open(
                    `https://wa.me/?text=${encodeURIComponent('Check out this quiz! ' + shareUrl)}`,
                    '_blank'
                  )}
                >
                  WhatsApp
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
