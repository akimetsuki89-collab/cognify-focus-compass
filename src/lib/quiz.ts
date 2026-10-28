/**
 * Learning Preferences Assessment — documented scoring.
 * Each option awards points to one or more preference dimensions.
 * Dimension score = points earned / max possible points for that dimension × 100.
 * A profile is "mixed" when the top two dimensions are within MIXED_MARGIN points.
 * Habit questions (recall, spacing, gap-finding) are reported separately.
 */
export type Dim = "visual" | "auditory" | "readwrite" | "practical";
export type HabitDim = "recall" | "spacing";

export const DIM_LABEL: Record<Dim, string> = {
  visual: "Visual",
  auditory: "Listening & Discussion",
  readwrite: "Reading & Writing",
  practical: "Practical & Applied",
};

type Points = Partial<Record<Dim | HabitDim, number>>;
export interface Question {
  q: string;
  options: { label: string; points: Points }[];
}

export const QUESTIONS: Question[] = [
  {
    q: "When learning a new concept, what do you find most helpful first?",
    options: [
      { label: "A diagram or chart showing how parts connect", points: { visual: 2 } },
      { label: "Someone explaining it out loud", points: { auditory: 2 } },
      { label: "A clear written explanation", points: { readwrite: 2 } },
      { label: "Trying an example myself", points: { practical: 2 } },
    ],
  },
  {
    q: "How do you usually take notes?",
    options: [
      { label: "Mind maps, sketches, or colour-coding", points: { visual: 2 } },
      { label: "I rarely take notes; I prefer to listen", points: { auditory: 2 } },
      { label: "Detailed written notes or summaries", points: { readwrite: 2 } },
      { label: "Worked problems and examples", points: { practical: 2 } },
    ],
  },
  {
    q: "You need to learn directions to a new place. You would rather…",
    options: [
      { label: "Look at a map", points: { visual: 2 } },
      { label: "Have someone tell you the route", points: { auditory: 2 } },
      { label: "Read written step-by-step directions", points: { readwrite: 2 } },
      { label: "Just go and figure it out on the way", points: { practical: 2 } },
    ],
  },
  {
    q: "Which study resource sounds most appealing?",
    options: [
      { label: "An infographic or animated video", points: { visual: 2 } },
      { label: "A podcast or recorded lecture", points: { auditory: 2 } },
      { label: "A textbook chapter or article", points: { readwrite: 2 } },
      { label: "A lab, simulation, or practice worksheet", points: { practical: 2 } },
    ],
  },
  {
    q: "When you're stuck on a problem, what do you usually do?",
    options: [
      { label: "Draw it out", points: { visual: 2 } },
      { label: "Talk it through with someone", points: { auditory: 2 } },
      { label: "Re-read the explanation or write out what I know", points: { readwrite: 2 } },
      { label: "Try different approaches until one works", points: { practical: 2 } },
    ],
  },
  {
    q: "In class, which activity do you enjoy most?",
    options: [
      { label: "Watching demonstrations or slides with visuals", points: { visual: 2 } },
      { label: "Group discussions and debates", points: { auditory: 2 } },
      { label: "Reading and written assignments", points: { readwrite: 2 } },
      { label: "Hands-on projects and experiments", points: { practical: 2 } },
    ],
  },
  {
    q: "How do you prefer to explain an idea to a friend?",
    options: [
      { label: "Sketch a quick diagram", points: { visual: 2 } },
      { label: "Talk it through", points: { auditory: 2 } },
      { label: "Send them a written summary", points: { readwrite: 2 } },
      { label: "Show them with an example", points: { practical: 2 } },
    ],
  },
  {
    q: "When reviewing for a test, what feels most natural?",
    options: [
      { label: "Re-drawing charts and timelines", points: { visual: 2 } },
      { label: "Quizzing out loud or with a study partner", points: { auditory: 2, recall: 1 } },
      { label: "Rewriting summaries", points: { readwrite: 2 } },
      { label: "Doing practice questions", points: { practical: 2, recall: 1 } },
    ],
  },
  {
    q: "Do you prefer studying alone or discussing ideas with others?",
    options: [
      { label: "Alone, with visual materials", points: { visual: 1 } },
      { label: "With others — discussion helps me", points: { auditory: 2 } },
      { label: "Alone, reading and writing", points: { readwrite: 1 } },
      { label: "Either, as long as I'm practising", points: { practical: 1 } },
    ],
  },
  {
    q: "How often do you test your memory without looking at your notes?",
    options: [
      { label: "Almost never", points: {} },
      { label: "Sometimes, right before a test", points: { recall: 1 } },
      { label: "Regularly while studying", points: { recall: 2 } },
      { label: "It's my main study method", points: { recall: 3 } },
    ],
  },
  {
    q: "How often do you revisit material you learned weeks ago?",
    options: [
      { label: "Only before exams", points: {} },
      { label: "Occasionally", points: { spacing: 1 } },
      { label: "On a rough schedule", points: { spacing: 2 } },
      { label: "On a planned review schedule", points: { spacing: 3 } },
    ],
  },
  {
    q: "Which helps you most to find gaps in your understanding?",
    options: [
      { label: "Seeing a concept map with missing pieces", points: { visual: 1 } },
      { label: "Explaining it to someone else", points: { auditory: 1, recall: 1 } },
      { label: "Writing an answer from memory", points: { readwrite: 1, recall: 2 } },
      { label: "Attempting problems and seeing where I fail", points: { practical: 1, recall: 2 } },
    ],
  },
  {
    q: "When remembering something you studied, you tend to recall…",
    options: [
      { label: "What the page or diagram looked like", points: { visual: 2 } },
      { label: "What the teacher said", points: { auditory: 2 } },
      { label: "The words you read or wrote", points: { readwrite: 2 } },
      { label: "What you did or practised", points: { practical: 2 } },
    ],
  },
  {
    q: "Which type of homework do you look forward to most?",
    options: [
      { label: "Creating a poster or visual presentation", points: { visual: 2 } },
      { label: "Giving a talk or recording an explanation", points: { auditory: 2 } },
      { label: "Writing an essay or report", points: { readwrite: 2 } },
      { label: "Building a model or solving a problem set", points: { practical: 2 } },
    ],
  },
];

export const DIMS: Dim[] = ["visual", "auditory", "readwrite", "practical"];
export const MIXED_MARGIN = 10;

function maxPoints(key: Dim | HabitDim) {
  return QUESTIONS.reduce((sum, q) => sum + Math.max(0, ...q.options.map((o) => o.points[key] ?? 0)), 0);
}

export function scoreAnswers(answers: (number | null)[]) {
  const raw: Record<string, number> = { visual: 0, auditory: 0, readwrite: 0, practical: 0, recall: 0, spacing: 0 };
  answers.forEach((a, i) => {
    if (a === null || a === undefined) return;
    const pts = QUESTIONS[i]?.options[a]?.points ?? {};
    for (const [k, v] of Object.entries(pts)) raw[k] = (raw[k] ?? 0) + (v ?? 0);
  });
  const scores: Record<string, number> = {};
  for (const k of Object.keys(raw)) {
    const m = maxPoints(k as Dim);
    scores[k] = m ? Math.round(((raw[k] ?? 0) / m) * 100) : 0;
  }
  return scores as Record<Dim | HabitDim, number>;
}

export function topPreferences(scores: Record<Dim, number>) {
  const sorted = [...DIMS].sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0));
  const top = sorted.filter((d) => (scores[sorted[0]!] ?? 0) - (scores[d] ?? 0) <= MIXED_MARGIN);
  return { sorted, top, mixed: top.length > 1 };
}

export const DIM_TECHNIQUES: Record<Dim, { methods: string[]; articles: string[]; task: { title: string; notes: string } }> = {
  visual: {
    methods: ["Draw concept maps from memory, then check them", "Convert notes into timelines or flowcharts", "Pair diagrams with written explanations (dual coding)"],
    articles: ["active-recall", "difficult-subjects"],
    task: { title: "Concept map from memory", notes: "Draw a concept map of the topic without notes, then check and fill gaps." },
  },
  auditory: {
    methods: ["Explain the topic out loud as if teaching it", "Quiz a study partner and swap roles", "Summarise a lecture verbally in 2 minutes"],
    articles: ["active-recall", "critical-thinking"],
    task: { title: "Teach-it-back session", notes: "Explain each sub-topic aloud from memory; note where you hesitate." },
  },
  readwrite: {
    methods: ["Blank-page recall: write everything you remember", "Turn headings into questions and answer them", "Write short summaries in your own words"],
    articles: ["active-recall", "common-mistakes"],
    task: { title: "Blank-page recall", notes: "Write everything you remember about the topic, then check against notes." },
  },
  practical: {
    methods: ["Do practice questions before re-reading", "Mix problem types in one session (interleaving)", "Keep an error log of mistakes"],
    articles: ["difficult-subjects", "exam-preparation"],
    task: { title: "Mixed practice problems", notes: "Solve a shuffled set of problem types, then log every mistake." },
  },
};
