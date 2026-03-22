export interface LearningObjective {
    subject: 'math' | 'science' | 'history' | 'literacy' | 'coding' | 'ecology';
    gradeLevel: number;
    concept: string;
    commonCoreStandard?: string;
}
export interface Question {
    text: string;
    hint?: string;
    objective: LearningObjective;
}
export interface StorySegment {
    id: string;
    intro: string;
    question: string;
    hint: string;
    correctContinuation: string;
    incorrectContinuation: string;
    objective: LearningObjective;
    difficulty: 'easy' | 'medium' | 'hard';
    ageGroups: string[];
}
export interface StoryType {
    id: string;
    name: string;
    description: string;
    ageGroups: string[];
    subjects: string[];
    segments: StorySegment[];
}
export interface SessionState {
    sessionId: string;
    profileId: string;
    storyType: string;
    ageGroup: string;
    currentSegmentIndex: number;
    questionsAnswered: number;
    correctAnswers: number;
    consecutiveWrong: number;
    consecutiveCorrect: number;
    totalPoints: number;
    conceptsCovered: string[];
}
