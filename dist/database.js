import Database from 'better-sqlite3';
import { join } from 'path';
import { homedir } from 'os';
import { mkdirSync } from 'fs';
const DB_DIR = join(homedir(), '.story-teacher');
const DB_PATH = join(DB_DIR, 'story-teacher.db');
let db;
export function getDatabase() {
    if (!db) {
        mkdirSync(DB_DIR, { recursive: true });
        db = new Database(DB_PATH);
        db.pragma('journal_mode = WAL');
        initializeSchema(db);
    }
    return db;
}
function initializeSchema(database) {
    database.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      profileId TEXT NOT NULL,
      storyType TEXT NOT NULL,
      ageGroup TEXT NOT NULL,
      startedAt INTEGER NOT NULL,
      lastActivityAt INTEGER NOT NULL,
      questionsAnswered INTEGER DEFAULT 0,
      correctAnswers INTEGER DEFAULT 0,
      totalPoints INTEGER DEFAULT 0,
      conceptsCovered TEXT DEFAULT '[]',
      isComplete INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS answers (
      id TEXT PRIMARY KEY,
      sessionId TEXT NOT NULL,
      question TEXT NOT NULL,
      userAnswer TEXT NOT NULL,
      correct INTEGER NOT NULL,
      concept TEXT NOT NULL,
      subject TEXT NOT NULL,
      gradeLevel INTEGER NOT NULL,
      pointsEarned INTEGER NOT NULL,
      timestamp INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      totalSessions INTEGER DEFAULT 0,
      totalPoints INTEGER DEFAULT 0,
      lastSessionAt INTEGER,
      streakDays INTEGER DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_profileId ON sessions(profileId);
    CREATE INDEX IF NOT EXISTS idx_answers_sessionId ON answers(sessionId);
  `);
}
export function createSession(session) {
    const database = getDatabase();
    database.prepare(`
    INSERT INTO sessions (id, profileId, storyType, ageGroup, startedAt, lastActivityAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(session.id, session.profileId, session.storyType, session.ageGroup, session.startedAt, session.lastActivityAt);
}
export function getSession(sessionId) {
    const database = getDatabase();
    return database.prepare('SELECT * FROM sessions WHERE id = ?').get(sessionId);
}
export function updateSession(sessionId, updates) {
    const database = getDatabase();
    const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = [...Object.values(updates), sessionId];
    database.prepare(`UPDATE sessions SET ${fields} WHERE id = ?`).run(...values);
}
export function recordAnswer(answer) {
    const database = getDatabase();
    database.prepare(`
    INSERT INTO answers (id, sessionId, question, userAnswer, correct, concept, subject, gradeLevel, pointsEarned, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(answer.id, answer.sessionId, answer.question, answer.userAnswer, answer.correct, answer.concept, answer.subject, answer.gradeLevel, answer.pointsEarned, answer.timestamp);
}
export function getSessionAnswers(sessionId) {
    const database = getDatabase();
    return database.prepare('SELECT * FROM answers WHERE sessionId = ? ORDER BY timestamp ASC').all(sessionId);
}
export function getOrCreateProfile(profileId) {
    const database = getDatabase();
    const existing = database.prepare('SELECT * FROM profiles WHERE id = ?').get(profileId);
    if (existing)
        return existing;
    database.prepare(`
    INSERT INTO profiles (id, totalSessions, totalPoints, lastSessionAt, streakDays)
    VALUES (?, 0, 0, NULL, 0)
  `).run(profileId);
    return database.prepare('SELECT * FROM profiles WHERE id = ?').get(profileId);
}
export function updateProfile(profileId, updates) {
    const database = getDatabase();
    const fields = Object.keys(updates).map(k => `${k} = ?`).join(', ');
    const values = [...Object.values(updates), profileId];
    database.prepare(`UPDATE profiles SET ${fields} WHERE id = ?`).run(...values);
}
export function getProfileSessions(profileId) {
    const database = getDatabase();
    return database.prepare('SELECT * FROM sessions WHERE profileId = ? ORDER BY startedAt DESC').all(profileId);
}
export function calculateStreakDays(profileId) {
    const database = getDatabase();
    const sessions = database.prepare(`
    SELECT date(startedAt / 1000, 'unixepoch') as day
    FROM sessions
    WHERE profileId = ?
    GROUP BY day
    ORDER BY day DESC
  `).all(profileId);
    if (sessions.length === 0)
        return 0;
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < sessions.length; i++) {
        const sessionDate = new Date(sessions[i].day);
        const expectedDate = new Date(today);
        expectedDate.setDate(today.getDate() - i);
        if (sessionDate.toDateString() === expectedDate.toDateString()) {
            streak++;
        }
        else {
            break;
        }
    }
    return streak;
}
