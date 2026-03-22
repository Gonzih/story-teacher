import { StorySegment } from './stories/types.js';
export interface DifficultyState {
    consecutiveWrong: number;
    consecutiveCorrect: number;
    totalCorrect: number;
    totalAnswered: number;
    usedSegmentIds: string[];
}
export declare function selectNextSegment(state: DifficultyState, storyType: string, ageGroup: string): StorySegment | null;
export declare function shouldAddExtraHint(state: DifficultyState): boolean;
export declare function calculatePoints(correct: boolean, difficulty: string, consecutiveCorrect: number): number;
export declare function getMilestoneMessage(questionsAnswered: number): string | null;
export declare function getEncouragementAfterWrong(consecutiveWrong: number): string;
