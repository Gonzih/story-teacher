import { StoryType } from './types.js';
export declare const storyRegistry: Map<string, StoryType>;
export declare function getStoryType(id: string): StoryType | undefined;
export declare function getAllStoryTypes(): StoryType[];
export declare function getSegmentsForAgeGroup(storyId: string, ageGroup: string): import("./types.js").StorySegment[];
export declare function ageGroupMatches(segmentAgeGroup: string, targetAgeGroup: string): boolean;
export { StoryType } from './types.js';
export type { StorySegment, LearningObjective, Question, SessionState } from './types.js';
