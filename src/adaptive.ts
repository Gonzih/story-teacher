import { StorySegment } from './stories/types.js';
import { getSegmentsForAgeGroup } from './stories/index.js';

export interface DifficultyState {
  consecutiveWrong: number;
  consecutiveCorrect: number;
  totalCorrect: number;
  totalAnswered: number;
  usedSegmentIds: string[];
}

export function selectNextSegment(
  state: DifficultyState,
  storyType: string,
  ageGroup: string
): StorySegment | null {
  const allSegments = getSegmentsForAgeGroup(storyType, ageGroup);

  if (allSegments.length === 0) return null;

  // Filter out already used segments
  const available = allSegments.filter(s => !state.usedSegmentIds.includes(s.id));

  if (available.length === 0) {
    // Recycle segments when exhausted (allow reuse)
    const recycled = allSegments.filter(s =>
      state.usedSegmentIds.slice(-Math.floor(allSegments.length / 2)).indexOf(s.id) === -1
    );
    if (recycled.length === 0) return allSegments[Math.floor(Math.random() * allSegments.length)];
    return pickByDifficulty(recycled, state);
  }

  return pickByDifficulty(available, state);
}

function pickByDifficulty(segments: StorySegment[], state: DifficultyState): StorySegment {
  let preferredDifficulty: 'easy' | 'medium' | 'hard';

  if (state.consecutiveWrong >= 3) {
    // Struggling — go easier
    preferredDifficulty = 'easy';
  } else if (state.consecutiveCorrect >= 5) {
    // On a roll — challenge them
    preferredDifficulty = 'hard';
  } else if (state.totalAnswered > 0 && state.totalCorrect / state.totalAnswered > 0.8) {
    // Doing well — medium/hard
    preferredDifficulty = 'medium';
  } else {
    preferredDifficulty = 'medium';
  }

  // Try to get preferred difficulty
  const preferred = segments.filter(s => s.difficulty === preferredDifficulty);
  if (preferred.length > 0) {
    return preferred[Math.floor(Math.random() * preferred.length)];
  }

  // Fall back to any difficulty, biased toward preferred
  const easier = ['easy', 'medium', 'hard'];
  if (state.consecutiveWrong >= 3) {
    for (const diff of easier) {
      const found = segments.filter(s => s.difficulty === diff);
      if (found.length > 0) return found[Math.floor(Math.random() * found.length)];
    }
  }

  // Return random from available
  return segments[Math.floor(Math.random() * segments.length)];
}

export function shouldAddExtraHint(state: DifficultyState): boolean {
  return state.consecutiveWrong >= 3;
}

export function calculatePoints(correct: boolean, difficulty: string, consecutiveCorrect: number): number {
  if (!correct) return 0;

  let base = 10;
  if (difficulty === 'medium') base = 15;
  if (difficulty === 'hard') base = 25;

  // Streak bonus
  if (consecutiveCorrect >= 5) base = Math.floor(base * 1.5);
  else if (consecutiveCorrect >= 3) base = Math.floor(base * 1.2);

  return base;
}

export function getMilestoneMessage(questionsAnswered: number): string | null {
  const milestones: Record<number, string> = {
    5: "AMAZING! You've answered 5 questions! The whole kingdom is celebrating your brilliance! Keep going — great adventures lie ahead!",
    10: "TEN QUESTIONS! You are a true champion! The story-world is glowing with your achievements! You're unstoppable!",
    15: "FIFTEEN! You've become a legend in this world! Ancient records are being updated to include YOUR name! What a journey!",
    20: "TWENTY QUESTIONS — you've mastered the realm! The greatest adventurers who ever lived couldn't have done better!",
  };

  return milestones[questionsAnswered] ?? null;
}

export function getEncouragementAfterWrong(consecutiveWrong: number): string {
  const messages = [
    "Almost! Let's think about this together...",
    "Great try! Every explorer gets stuck sometimes — that's how we learn!",
    "You're so close! Let me give you a helpful clue...",
    "Don't worry at all — even the wisest wizards need hints sometimes!",
    "The path forward becomes clearer with each step — here's another clue!",
  ];

  const idx = Math.min(consecutiveWrong - 1, messages.length - 1);
  return messages[idx];
}
