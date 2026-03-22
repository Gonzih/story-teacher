import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { ListToolsRequestSchema, CallToolRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { v4 as uuidv4 } from 'uuid';
import { createSession, getSession, updateSession, recordAnswer, getSessionAnswers, getOrCreateProfile, updateProfile, getProfileSessions, calculateStreakDays, } from './database.js';
import { getAllStoryTypes, getStoryType, getSegmentsForAgeGroup, } from './stories/index.js';
import { selectNextSegment, calculatePoints, getMilestoneMessage, getEncouragementAfterWrong, shouldAddExtraHint, } from './adaptive.js';
import { generateStoryContinuation, generateStoryIntro, } from './claude.js';
// In-memory session state (supplements SQLite for current segment tracking)
const sessionStateCache = new Map();
export function createServer() {
    const server = new Server({ name: 'story-teacher', version: '0.1.0' }, { capabilities: { tools: {} } });
    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: [
            {
                name: 'start_story',
                description: 'Start a new educational story session for a child. Returns the story introduction, first question, and a session ID.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        profileId: { type: 'string', description: 'Unique identifier for the child profile' },
                        storyType: { type: 'string', description: 'Story type ID (e.g. number-kingdom, science-ship). If omitted, a random one is chosen.' },
                        ageGroup: { type: 'string', enum: ['5-7', '8-10', '11-12'], description: "Child's age group" },
                    },
                    required: ['profileId', 'ageGroup'],
                },
            },
            {
                name: 'answer',
                description: "Submit a child's answer to the current story question. Returns story continuation and next question.",
                inputSchema: {
                    type: 'object',
                    properties: {
                        sessionId: { type: 'string', description: 'Session ID from start_story' },
                        answer: { type: 'string', description: "The child's answer to the current question" },
                    },
                    required: ['sessionId', 'answer'],
                },
            },
            {
                name: 'get_story_types',
                description: 'List all available story types with descriptions.',
                inputSchema: { type: 'object', properties: {} },
            },
            {
                name: 'get_session_summary',
                description: 'Get a summary of what was learned in a session.',
                inputSchema: {
                    type: 'object',
                    properties: {
                        sessionId: { type: 'string', description: 'Session ID to summarize' },
                    },
                    required: ['sessionId'],
                },
            },
            {
                name: 'get_progress',
                description: "Get a child's overall learning progress across all sessions.",
                inputSchema: {
                    type: 'object',
                    properties: {
                        profileId: { type: 'string', description: 'Profile ID to get progress for' },
                    },
                    required: ['profileId'],
                },
            },
        ],
    }));
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args } = request.params;
        try {
            switch (name) {
                case 'start_story': return await handleStartStory(args);
                case 'answer': return await handleAnswer(args);
                case 'get_story_types': return handleGetStoryTypes();
                case 'get_session_summary': return await handleGetSessionSummary(args);
                case 'get_progress': return await handleGetProgress(args);
                default:
                    return { content: [{ type: 'text', text: `Unknown tool: ${name}` }], isError: true };
            }
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            return { content: [{ type: 'text', text: `Error: ${message}` }], isError: true };
        }
    });
    return server;
}
async function handleStartStory(args) {
    const { profileId, ageGroup } = args;
    // Pick story type
    let storyTypeId = args.storyType;
    if (!storyTypeId) {
        const allTypes = getAllStoryTypes();
        const compatible = allTypes.filter(t => t.ageGroups.some(ag => ageGroupOverlaps(ag, ageGroup)));
        if (compatible.length === 0)
            throw new Error('No compatible story types for this age group');
        storyTypeId = compatible[Math.floor(Math.random() * compatible.length)].id;
    }
    const story = getStoryType(storyTypeId);
    if (!story)
        throw new Error(`Story type not found: ${storyTypeId}`);
    // Get segments for this age group
    const segments = getSegmentsForAgeGroup(storyTypeId, ageGroup);
    if (segments.length === 0)
        throw new Error(`No segments available for age group ${ageGroup} in ${storyTypeId}`);
    // Pick first segment (easy one if possible)
    const easySegments = segments.filter(s => s.difficulty === 'easy');
    const firstSegment = easySegments.length > 0
        ? easySegments[Math.floor(Math.random() * easySegments.length)]
        : segments[0];
    // Create session
    const sessionId = uuidv4();
    const now = Date.now();
    createSession({
        id: sessionId,
        profileId,
        storyType: storyTypeId,
        ageGroup,
        startedAt: now,
        lastActivityAt: now,
    });
    // Ensure profile exists
    getOrCreateProfile(profileId);
    // Cache session state
    sessionStateCache.set(sessionId, {
        currentSegment: firstSegment,
        consecutiveWrong: 0,
        consecutiveCorrect: 0,
        usedSegmentIds: [firstSegment.id],
    });
    // Generate intro with Claude
    const storyIntro = await generateStoryIntro(story.id, story.name, ageGroup, firstSegment.intro, firstSegment.question);
    const firstQuestion = {
        text: firstSegment.question,
        hint: firstSegment.hint,
        objective: firstSegment.objective,
    };
    return {
        content: [{
                type: 'text',
                text: JSON.stringify({
                    sessionId,
                    storyIntro,
                    firstQuestion,
                    storyName: story.name,
                    storyDescription: story.description,
                }, null, 2),
            }],
    };
}
async function handleAnswer(args) {
    const { sessionId, answer } = args;
    const session = getSession(sessionId);
    if (!session)
        throw new Error(`Session not found: ${sessionId}`);
    const cachedState = sessionStateCache.get(sessionId);
    if (!cachedState)
        throw new Error('Session state expired. Please start a new story.');
    const story = getStoryType(session.storyType);
    if (!story)
        throw new Error('Story type not found');
    const { currentSegment } = cachedState;
    // Evaluate answer using Claude or simple string matching
    const isCorrect = evaluateAnswer(answer, currentSegment);
    // Calculate points
    const points = calculatePoints(isCorrect, currentSegment.difficulty, cachedState.consecutiveCorrect);
    // Update consecutive counters
    if (isCorrect) {
        cachedState.consecutiveCorrect++;
        cachedState.consecutiveWrong = 0;
    }
    else {
        cachedState.consecutiveWrong++;
        cachedState.consecutiveCorrect = 0;
    }
    // Record answer
    const answerId = uuidv4();
    recordAnswer({
        id: answerId,
        sessionId,
        question: currentSegment.question,
        userAnswer: answer,
        correct: isCorrect ? 1 : 0,
        concept: currentSegment.objective.concept,
        subject: currentSegment.objective.subject,
        gradeLevel: currentSegment.objective.gradeLevel,
        pointsEarned: points,
        timestamp: Date.now(),
    });
    // Update session
    const newQuestionsAnswered = session.questionsAnswered + 1;
    const newCorrectAnswers = session.correctAnswers + (isCorrect ? 1 : 0);
    const newTotalPoints = session.totalPoints + points;
    const conceptsCovered = JSON.parse(session.conceptsCovered);
    if (!conceptsCovered.includes(currentSegment.objective.concept)) {
        conceptsCovered.push(currentSegment.objective.concept);
    }
    updateSession(sessionId, {
        questionsAnswered: newQuestionsAnswered,
        correctAnswers: newCorrectAnswers,
        totalPoints: newTotalPoints,
        conceptsCovered: JSON.stringify(conceptsCovered),
        lastActivityAt: Date.now(),
    });
    // Generate Claude story continuation
    const storyContinuation = await generateStoryContinuation({
        storyType: session.storyType,
        storyName: story.name,
        ageGroup: session.ageGroup,
        currentSegmentIntro: currentSegment.intro,
        question: currentSegment.question,
        userAnswer: answer,
        isCorrect,
        correctContinuation: currentSegment.correctContinuation,
        incorrectContinuation: currentSegment.incorrectContinuation,
        consecutiveWrong: cachedState.consecutiveWrong,
        questionsAnswered: newQuestionsAnswered,
    });
    // Check for milestone
    const milestoneMessage = getMilestoneMessage(newQuestionsAnswered);
    // Select next segment (only move on if correct, or if stuck)
    let nextQuestion = null;
    if (isCorrect || cachedState.consecutiveWrong >= 4) {
        // Move to next segment
        const difficultyState = {
            consecutiveWrong: cachedState.consecutiveWrong,
            consecutiveCorrect: cachedState.consecutiveCorrect,
            totalCorrect: newCorrectAnswers,
            totalAnswered: newQuestionsAnswered,
            usedSegmentIds: cachedState.usedSegmentIds,
        };
        const nextSegment = selectNextSegment(difficultyState, session.storyType, session.ageGroup);
        if (nextSegment) {
            cachedState.currentSegment = nextSegment;
            cachedState.usedSegmentIds.push(nextSegment.id);
            const extraHint = shouldAddExtraHint(difficultyState) ? ` 💡 Hint: ${nextSegment.hint}` : '';
            nextQuestion = {
                text: nextSegment.question + extraHint,
                hint: nextSegment.hint,
                objective: nextSegment.objective,
            };
            // Reset wrong counter when moving to new segment after being stuck
            if (!isCorrect) {
                cachedState.consecutiveWrong = 0;
            }
        }
    }
    else {
        // Stay on same question, show hint
        const encouragement = getEncouragementAfterWrong(cachedState.consecutiveWrong);
        nextQuestion = {
            text: `${encouragement} ${currentSegment.question}`,
            hint: currentSegment.hint,
            objective: currentSegment.objective,
        };
    }
    const result = {
        correct: isCorrect,
        storyContinuation,
        pointsEarned: points,
        totalPoints: newTotalPoints,
        questionsAnswered: newQuestionsAnswered,
    };
    if (nextQuestion)
        result.nextQuestion = nextQuestion;
    if (milestoneMessage)
        result.milestoneMessage = milestoneMessage;
    return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
}
function handleGetStoryTypes() {
    const types = getAllStoryTypes().map(t => ({
        id: t.id,
        name: t.name,
        description: t.description,
        ageGroups: t.ageGroups,
        subjects: t.subjects,
    }));
    return {
        content: [{ type: 'text', text: JSON.stringify(types, null, 2) }],
    };
}
async function handleGetSessionSummary(args) {
    const { sessionId } = args;
    const session = getSession(sessionId);
    if (!session)
        throw new Error(`Session not found: ${sessionId}`);
    const answers = getSessionAnswers(sessionId);
    const conceptsCovered = JSON.parse(session.conceptsCovered);
    const accuracy = session.questionsAnswered > 0
        ? Math.round((session.correctAnswers / session.questionsAnswered) * 100)
        : 0;
    const subjectBreakdown = {};
    for (const ans of answers) {
        if (!subjectBreakdown[ans.subject]) {
            subjectBreakdown[ans.subject] = { correct: 0, total: 0 };
        }
        subjectBreakdown[ans.subject].total++;
        if (ans.correct)
            subjectBreakdown[ans.subject].correct++;
    }
    const summary = {
        sessionId,
        storyType: session.storyType,
        ageGroup: session.ageGroup,
        conceptsCovered,
        questionsAnswered: session.questionsAnswered,
        correctAnswers: session.correctAnswers,
        accuracy,
        pointsEarned: session.totalPoints,
        subjectBreakdown,
        duration: Math.round((session.lastActivityAt - session.startedAt) / 60000),
        celebrationMessage: generateCelebrationMessage(accuracy, session.questionsAnswered),
    };
    return {
        content: [{ type: 'text', text: JSON.stringify(summary, null, 2) }],
    };
}
async function handleGetProgress(args) {
    const { profileId } = args;
    const profile = getOrCreateProfile(profileId);
    const sessions = getProfileSessions(profileId);
    const streakDays = calculateStreakDays(profileId);
    // Collect all topics explored
    const topicsExplored = new Set();
    for (const session of sessions) {
        const concepts = JSON.parse(session.conceptsCovered);
        concepts.forEach(c => topicsExplored.add(c));
    }
    // Calculate total correct and total answered across all sessions
    const totalAnswered = sessions.reduce((sum, s) => sum + s.questionsAnswered, 0);
    const totalCorrect = sessions.reduce((sum, s) => sum + s.correctAnswers, 0);
    const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
    // Story type breakdown
    const storyTypeBreakdown = {};
    for (const session of sessions) {
        storyTypeBreakdown[session.storyType] = (storyTypeBreakdown[session.storyType] || 0) + 1;
    }
    // Update streak in DB
    updateProfile(profileId, { streakDays });
    const progress = {
        profileId,
        totalSessions: sessions.length,
        topicsExplored: Array.from(topicsExplored),
        streakDays,
        totalPoints: sessions.reduce((sum, s) => sum + s.totalPoints, 0),
        totalQuestionsAnswered: totalAnswered,
        overallAccuracy,
        storyTypeBreakdown,
        favoriteSubject: getMostFrequentSubject(sessions),
    };
    return {
        content: [{ type: 'text', text: JSON.stringify(progress, null, 2) }],
    };
}
// Simple answer evaluation — checks if the answer contains key expected content
function evaluateAnswer(userAnswer, segment) {
    const answer = userAnswer.toLowerCase().trim();
    const concept = segment.objective.concept.toLowerCase();
    // Build expected answers from segment content
    const correctText = segment.correctContinuation.toLowerCase();
    // Extract numbers from the question for math
    const questionNumbers = segment.question.match(/\d+/g) || [];
    // Check if the answer appears in the correct continuation (often echoes the answer)
    const firstSentence = correctText.split('!')[0] + '!';
    // For math questions — check if any expected number appears
    if (segment.objective.subject === 'math') {
        const expectedNumbers = firstSentence.match(/\d+/g) || [];
        if (expectedNumbers.length > 0) {
            // Find numbers that are in the continuation but NOT in the question (those are answers)
            const questionNumberSet = new Set(questionNumbers);
            const answerNumbers = expectedNumbers.filter(n => !questionNumberSet.has(n));
            if (answerNumbers.length > 0) {
                return answerNumbers.some(n => answer.includes(n));
            }
        }
    }
    // For concept-based answers — check key words
    const keyWords = extractKeyWords(segment.correctContinuation, concept);
    const matchCount = keyWords.filter(kw => answer.includes(kw)).length;
    if (matchCount >= 1)
        return true;
    // Fallback: check if answer has meaningful overlap with correct continuation
    const continuationWords = firstSentence.split(/\s+/).filter(w => w.length > 4);
    const answerWords = answer.split(/\s+/);
    const overlap = answerWords.filter(w => continuationWords.some(cw => cw.includes(w) || w.includes(cw.replace(/[^a-z]/g, '')))).length;
    return overlap >= 2;
}
function extractKeyWords(text, concept) {
    // Extract key concept words from the correct continuation
    const words = text.toLowerCase()
        .replace(/[^a-z0-9\s-]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 3);
    // Add concept-specific terms
    const conceptWords = concept.split(/[\s/]+/).filter(w => w.length > 3);
    return [...new Set([...conceptWords, ...words.slice(0, 8)])];
}
function generateCelebrationMessage(accuracy, questionsAnswered) {
    if (questionsAnswered === 0)
        return "Your adventure is just beginning!";
    if (accuracy >= 90)
        return "INCREDIBLE! You're a true genius of this world! Your knowledge shines like a thousand stars!";
    if (accuracy >= 75)
        return "WONDERFUL! You've proven yourself a true hero of learning! The kingdom celebrates you!";
    if (accuracy >= 60)
        return "GREAT WORK! You've learned so much today — every question made you smarter and braver!";
    return "You explored so bravely today! Every question you tried is a step on the road to wisdom. Come back for more adventures!";
}
function getMostFrequentSubject(sessions) {
    const counts = {};
    for (const session of sessions) {
        counts[session.storyType] = (counts[session.storyType] || 0) + 1;
    }
    const entries = Object.entries(counts);
    if (entries.length === 0)
        return 'none yet';
    return entries.sort((a, b) => b[1] - a[1])[0][0];
}
function ageGroupOverlaps(ag1, ag2) {
    const parseRange = (s) => {
        const parts = s.split('-').map(Number);
        return [parts[0], parts[1]];
    };
    const [min1, max1] = parseRange(ag1);
    const [min2, max2] = parseRange(ag2);
    return min1 <= max2 && max1 >= min2;
}
