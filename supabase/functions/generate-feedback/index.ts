import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { topic, score, totalQuestions, incorrectTopics, type } = body;
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    let systemPrompt: string;
    let userPrompt: string;
    let maxTokens = 150;

    if (type === 'study') {
      // Topic Study mode - teach the topic
      console.log(`Generating study content for topic: ${topic}`);
      
      systemPrompt = `You are an expert educational tutor. Your goal is to teach topics in a clear, engaging, and comprehensive way. Use examples, analogies, and structured explanations. Format your response with clear sections using markdown.`;
      
      userPrompt = `Please teach me about "${topic}". 

Provide a comprehensive yet accessible explanation that includes:
1. A brief introduction/definition
2. Key concepts and principles
3. Practical examples or applications
4. Important things to remember

Make it engaging and easy to understand for a student.`;
      
      maxTokens = 1000;
    } else {
      // Quiz feedback mode
      console.log(`Generating feedback for topic: ${topic}, score: ${score}/${totalQuestions}`);
      
      const accuracy = Math.round((score / totalQuestions) * 100);
      
      systemPrompt = `You are an encouraging and helpful study coach. Provide brief, personalized feedback to a student who just completed a quiz. Be supportive but honest. Keep your response to 2-3 sentences maximum.`;
      
      userPrompt = `A student just completed a quiz on "${topic}" and scored ${score} out of ${totalQuestions} (${accuracy}% accuracy).

${incorrectTopics && incorrectTopics.length > 0 ? `They struggled with questions about: ${incorrectTopics.join(', ')}` : 'They got all questions correct!'}

Provide 2-3 sentences of personalized, encouraging feedback. If they did poorly, suggest what to focus on. If they did well, celebrate their achievement.`;
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: type === 'study' ? 'google/gemini-2.5-flash' : 'google/gemini-2.5-flash-lite',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: type === 'study' ? 0.7 : 0.8,
        max_tokens: maxTokens,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ 
            error: 'Rate limit exceeded. Please try again in a moment.',
            feedback: type === 'study' 
              ? 'Unable to generate content right now. Please try again in a moment.' 
              : `Great effort! You scored ${score}/${totalQuestions}. Keep practicing to improve!`
          }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ 
            error: 'Service temporarily unavailable. Please try again later.',
            feedback: type === 'study' 
              ? 'Service temporarily unavailable. Please try again later.' 
              : `You scored ${score}/${totalQuestions}. Keep up the good work!`
          }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      
      if (type === 'study') {
        return new Response(
          JSON.stringify({ feedback: 'Unable to generate study content. Please try again.' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      const accuracy = Math.round((score / totalQuestions) * 100);
      return new Response(
        JSON.stringify({ feedback: `You scored ${score}/${totalQuestions} (${accuracy}%). ${accuracy >= 80 ? 'Excellent work!' : accuracy >= 60 ? 'Good effort! Keep practicing.' : 'Keep studying and you\'ll improve!'}` }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const feedback = data.choices?.[0]?.message?.content || (type === 'study' 
      ? 'Unable to generate content. Please try again.' 
      : `You scored ${score}/${totalQuestions}. Keep up the good work!`);

    console.log('Generated content:', feedback.substring(0, 100) + '...');

    return new Response(
      JSON.stringify({ feedback }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in generate-feedback:', error);
    return new Response(
      JSON.stringify({ feedback: 'Great effort on completing the quiz! Keep practicing to improve your knowledge.' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
