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
export declare function generateStoryContinuation(context: StoryContext): Promise<string>;
export declare function generateStoryIntro(storyType: string, storyName: string, ageGroup: string, segmentIntro: string, firstQuestion: string): Promise<string>;
