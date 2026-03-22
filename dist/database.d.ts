import Database from 'better-sqlite3';
export declare function getDatabase(): Database.Database;
export interface SessionRow {
    id: string;
    profileId: string;
    storyType: string;
    ageGroup: string;
    startedAt: number;
    lastActivityAt: number;
    questionsAnswered: number;
    correctAnswers: number;
    totalPoints: number;
    conceptsCovered: string;
    isComplete: number;
}
export interface AnswerRow {
    id: string;
    sessionId: string;
    question: string;
    userAnswer: string;
    correct: number;
    concept: string;
    subject: string;
    gradeLevel: number;
    pointsEarned: number;
    timestamp: number;
}
export interface ProfileRow {
    id: string;
    totalSessions: number;
    totalPoints: number;
    lastSessionAt: number | null;
    streakDays: number;
}
export declare function createSession(session: Omit<SessionRow, 'questionsAnswered' | 'correctAnswers' | 'totalPoints' | 'conceptsCovered' | 'isComplete'>): void;
export declare function getSession(sessionId: string): SessionRow | undefined;
export declare function updateSession(sessionId: string, updates: Partial<Omit<SessionRow, 'id'>>): void;
export declare function recordAnswer(answer: AnswerRow): void;
export declare function getSessionAnswers(sessionId: string): AnswerRow[];
export declare function getOrCreateProfile(profileId: string): ProfileRow;
export declare function updateProfile(profileId: string, updates: Partial<Omit<ProfileRow, 'id'>>): void;
export declare function getProfileSessions(profileId: string): SessionRow[];
export declare function calculateStreakDays(profileId: string): number;
