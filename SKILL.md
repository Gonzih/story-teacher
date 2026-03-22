# story-teacher Skill

## What it does

Runs educational storytelling sessions for children aged 5–12 via MCP. Each session is a choose-your-own-adventure story where learning questions are embedded naturally in the narrative. Correct answers advance the story dramatically; wrong answers get a gentle narrative redirect (never "wrong").

## How to use

1. Call `get_story_types` to show the user which adventures are available
2. Call `start_story` with the child's profile ID, age group, and chosen story
3. Present the `storyIntro` and `firstQuestion.text` to the child
4. When the child responds, call `answer` with the session ID and their answer
5. Present `storyContinuation` and `nextQuestion.text`
6. Repeat until the child is done, then call `get_session_summary`

## Age groups

- `5-7` — Very young; simple vocabulary, counting, basic addition/subtraction
- `8-10` — Elementary; multiplication, fractions, basic science, history
- `11-12` — Pre-teen; algebra, complex science, deeper history, coding logic

## Example session

```
Parent: Start a math story for my 7-year-old named Sam
→ start_story({ profileId: "sam", ageGroup: "5-7", storyType: "number-kingdom" })

Child: [reads intro and question]
Child: "8"
→ answer({ sessionId: "...", answer: "8" })
→ Returns: correct=true, story celebration, next question
```

## Points system

- Easy correct: 10 points
- Medium correct: 15 points
- Hard correct: 25 points
- Streak bonus (3+ correct): 1.2×
- Milestone messages every 5 correct answers
