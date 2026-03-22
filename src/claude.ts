import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

export interface StoryContext {
  storyType: string;
  storyName: string;
  ageGroup: string;
  currentSegmentIntro: string;
  question: string;
  userAnswer: string;
  isCorrect: boolean;
  correctContinuation: string;
  incorrectContinuation: string;
  consecutiveWrong: number;
  questionsAnswered: number;
  characterName?: string;
}

export async function generateStoryContinuation(context: StoryContext): Promise<string> {
  const ageDescriptor = context.ageGroup === '5-7' ? 'ages 5-7 (very young, simple vocabulary)' :
    context.ageGroup === '8-10' ? 'ages 8-10 (elementary school, curious and energetic)' :
      'ages 11-12 (pre-teen, sophisticated, loves challenges)';

  const systemPrompt = `You are a magical storyteller for children aged ${context.ageGroup}. You are narrating "${context.storyName}".
Your voice is warm, exciting, and encouraging. You NEVER break story immersion.
When a child answers correctly: celebrate with the story, make them feel heroic and brilliant!
When a child answers incorrectly: gently redirect through the narrative — the story pauses briefly, a character helps, but you NEVER say "wrong" or "incorrect". Keep it narrative: "Hmm, the door doesn't open yet..." or "The spell fizzles a little..."
Keep responses SHORT (2-4 sentences). Age-appropriate vocabulary for ${ageDescriptor}. No scary or dark themes. Pure adventure, wonder, and encouragement.
Always end on an exciting note that makes the child want to keep going.`;

  const userMessage = context.isCorrect
    ? `The child is in the story: "${context.storyType}".
The current scene: ${context.currentSegmentIntro}
The question was: "${context.question}"
The child answered: "${context.userAnswer}" — which is CORRECT!
The template continuation is: "${context.correctContinuation}"
Generate an exciting, celebratory 2-4 sentence story continuation in this world. Make the child feel like a hero! Be creative and add vivid sensory details.`
    : `The child is in the story: "${context.storyType}".
The current scene: ${context.currentSegmentIntro}
The question was: "${context.question}"
The child answered: "${context.userAnswer}" — which needs another try.
${context.consecutiveWrong >= 3 ? 'This child has tried several times — be extra gentle and hint very directly through the story.' : ''}
The template continuation is: "${context.incorrectContinuation}"
Generate a kind, narrative 2-4 sentence story continuation that gently redirects without breaking immersion. Never say "wrong". A story character can offer a clue.`;

  try {
    let fullText = '';

    const stream = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 16000,
      thinking: {
        type: 'enabled',
        budget_tokens: 8000,
      },
      system: systemPrompt,
      messages: [{ role: 'user', content: userMessage }],
      stream: true,
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta') {
        if (event.delta.type === 'text_delta') {
          fullText += event.delta.text;
        }
      }
    }

    return fullText.trim() || (context.isCorrect ? context.correctContinuation : context.incorrectContinuation);
  } catch (error) {
    // Fallback to template text if Claude fails
    console.error('Claude generation failed, using template:', error);
    return context.isCorrect ? context.correctContinuation : context.incorrectContinuation;
  }
}

export async function generateStoryIntro(
  storyType: string,
  storyName: string,
  ageGroup: string,
  segmentIntro: string,
  firstQuestion: string
): Promise<string> {
  const systemPrompt = `You are a magical storyteller for children aged ${ageGroup}. You are narrating "${storyName}".
Your voice is warm, inviting, and full of wonder. Write a captivating opening that draws the child immediately into the adventure.
Keep it to 3-4 sentences. Age-appropriate. No scary themes. Pure excitement and possibility!`;

  try {
    let fullText = '';

    const stream = await client.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 8000,
      thinking: {
        type: 'enabled',
        budget_tokens: 4000,
      },
      system: systemPrompt,
      messages: [{
        role: 'user',
        content: `Generate a captivating 3-4 sentence story introduction based on this template: "${segmentIntro}". End with a hint of the adventure ahead. The first challenge will involve: "${firstQuestion}". Make it irresistible!`,
      }],
      stream: true,
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta') {
        if (event.delta.type === 'text_delta') {
          fullText += event.delta.text;
        }
      }
    }

    return fullText.trim() || segmentIntro;
  } catch (error) {
    console.error('Claude intro generation failed, using template:', error);
    return segmentIntro;
  }
}
