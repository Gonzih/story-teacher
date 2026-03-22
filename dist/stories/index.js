import { numberKingdom } from './number-kingdom.js';
import { scienceShip } from './science-ship.js';
import { timeTraveler } from './time-traveler.js';
import { wordWizard } from './word-wizard.js';
import { codingQuest } from './coding-quest.js';
import { ecoExplorer } from './eco-explorer.js';
export const storyRegistry = new Map([
    [numberKingdom.id, numberKingdom],
    [scienceShip.id, scienceShip],
    [timeTraveler.id, timeTraveler],
    [wordWizard.id, wordWizard],
    [codingQuest.id, codingQuest],
    [ecoExplorer.id, ecoExplorer],
]);
export function getStoryType(id) {
    return storyRegistry.get(id);
}
export function getAllStoryTypes() {
    return Array.from(storyRegistry.values());
}
export function getSegmentsForAgeGroup(storyId, ageGroup) {
    const story = storyRegistry.get(storyId);
    if (!story)
        return [];
    return story.segments.filter(s => s.ageGroups.some(ag => ageGroupMatches(ag, ageGroup)));
}
export function ageGroupMatches(segmentAgeGroup, targetAgeGroup) {
    // Parse age ranges like "5-7", "8-10", "11-12", "7-11", "9-12", etc.
    const parseRange = (s) => {
        const parts = s.split('-').map(Number);
        return [parts[0], parts[1]];
    };
    const [sMin, sMax] = parseRange(segmentAgeGroup);
    const [tMin, tMax] = parseRange(targetAgeGroup);
    // Check if ranges overlap
    return sMin <= tMax && sMax >= tMin;
}
