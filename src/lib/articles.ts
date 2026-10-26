export const CATEGORIES = [
  "Focus and Concentration",
  "Active Recall",
  "Spaced Repetition",
  "Memory Techniques",
  "Note-Taking Methods",
  "Time Management",
  "Beating Procrastination",
  "Critical and Logical Thinking",
  "Exam Preparation",
  "Smartphone Distractions",
  "Effective Problem-Solving",
  "Healthy Study Habits",
] as const;

export type Category = (typeof CATEGORIES)[number];
export type Evidence = "Research-supported" | "Mixed evidence" | "General advice";

export interface Article {
  slug: string;
  title: string;
  category: Category;
  tags: string[];
  description: string;
  readMin: number;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  evidence: Evidence;
  evidenceNote: string;
  intro: string[];
  explanation: string[];
  steps: { title: string; body: string }[];
  example: string;
  mistakes: string[];
  summary: string;
  exercise: string;
  technique?: { title: string; notes: string; goalType: "pages" | "questions" | "lessons" | "custom"; target: number };
}

export const ARTICLES: Article[] = [
  {
    slug: "active-recall",
    title: "How Active Recall Improves Memory",
    category: "Active Recall",
    tags: ["memory", "testing effect", "retrieval"],
    description: "Why pulling information out of your head beats reading it again — and how to start today.",
    readMin: 6,
    difficulty: "Beginner",
    evidence: "Research-supported",
    evidenceNote:
      "Retrieval practice (the 'testing effect') is one of the most replicated findings in learning research, e.g. Roediger & Karpicke (2006) and Dunlosky et al. (2013), who rated practice testing as 'high utility'.",
    intro: [
      "Most students study by re-reading notes or highlighting. It feels productive because the material looks familiar — but familiarity is not the same as being able to remember it during an exam.",
      "Active recall flips the process: instead of putting information in, you practise getting it out.",
    ],
    explanation: [
      "Every time you successfully retrieve a memory, it becomes easier to retrieve again. Retrieval also exposes what you don't know, so you can focus your time where it's needed.",
      "Active recall can take many forms: flashcards, answering questions without notes, writing everything you remember on a blank page, or explaining a topic out loud.",
    ],
    steps: [
      { title: "Read a short section once", body: "Read one sub-topic carefully — a page or two, not a whole chapter." },
      { title: "Close the book", body: "Put your notes away. This step is uncomfortable, and that is the point." },
      { title: "Write what you remember", body: "On a blank page, write every key idea, definition, and example you can recall." },
      { title: "Check and correct", body: "Open your notes and mark what you missed or got wrong, using a different colour." },
      { title: "Turn gaps into questions", body: "Write a question for each gap. These become your next recall session." },
    ],
    example:
      "Studying cell biology: read the section on mitochondria, close the textbook, then write: 'Function? Structure? Why do muscle cells have many?' Answer from memory, check, and add a flashcard for the one detail you forgot (the inner membrane folds are called cristae).",
    mistakes: [
      "Peeking at the answer before genuinely trying to recall it.",
      "Only testing yourself on cards you already know well.",
      "Making flashcards that just copy whole paragraphs instead of asking one clear question.",
      "Stopping after one round — retrieval works best when repeated over days.",
    ],
    summary:
      "Testing yourself is not just a way to measure learning; it causes learning. Replace some re-reading time with closed-book recall and check your answers.",
    exercise:
      "Pick the last topic you studied. Set a 5-minute timer and write everything you remember on a blank page. Then compare with your notes and count what you missed.",
    technique: { title: "Active recall: blank-page review", notes: "Read a section, close notes, write everything you remember, then check and correct.", goalType: "questions", target: 15 },
  },
  {
    slug: "spaced-repetition",
    title: "Spaced Repetition: When Should You Review?",
    category: "Spaced Repetition",
    tags: ["memory", "forgetting curve", "review schedule"],
    description: "Spread your reviews out over time to remember more with the same effort.",
    readMin: 6,
    difficulty: "Beginner",
    evidence: "Research-supported",
    evidenceNote:
      "The spacing effect has been documented since Ebbinghaus (1885) and confirmed in many studies (e.g. Cepeda et al., 2006). Optimal intervals depend on how long you need to remember the material.",
    intro: [
      "Cramming can get you through tomorrow's quiz, but most of that information is gone a week later.",
      "Spaced repetition is the practice of reviewing material at increasing intervals, just as you are starting to forget it.",
    ],
    explanation: [
      "Memories fade over time — the 'forgetting curve'. Reviewing at the moment recall becomes slightly difficult strengthens the memory more than reviewing while it is still fresh.",
      "A simple schedule works well for students: review after 1 day, 3 days, 1 week, 2 weeks, and 1 month. Combine it with active recall for the strongest effect.",
    ],
    steps: [
      { title: "Learn the material", body: "Study a topic and create recall questions or flashcards." },
      { title: "Schedule review #1", body: "Review the questions the next day, from memory." },
      { title: "Expand the gaps", body: "If you got it right, push the next review further out (3 days, then 7, then 14)." },
      { title: "Reset what you missed", body: "If you got a card wrong, bring it back to a short interval." },
      { title: "Use a tool or a calendar", body: "Flashcard apps automate this, but a paper calendar works too." },
    ],
    example:
      "Learning 30 Spanish verbs on Monday: review on Tuesday (25 correct), the 5 missed ones again Wednesday, all 30 on Friday, then the following Friday, then two weeks later.",
    mistakes: [
      "Reviewing everything every day — this wastes time on items you already know.",
      "Skipping reviews and then cramming all the overdue cards at once.",
      "Spacing out passive re-reading instead of active recall.",
    ],
    summary:
      "Space your reviews out and increase the gap each time you remember correctly. You'll spend less total time and remember for longer.",
    exercise:
      "Choose one topic you learned this week. Write down five review dates in your calendar: tomorrow, +3 days, +7 days, +14 days, +30 days.",
    technique: { title: "Spaced review session", notes: "Review today's due flashcards from memory. Move correct cards further out; reset missed ones.", goalType: "questions", target: 30 },
  },
  {
    slug: "pomodoro",
    title: "The Pomodoro Technique: Does It Work for Everyone?",
    category: "Time Management",
    tags: ["focus", "breaks", "timer"],
    description: "25 minutes on, 5 minutes off. Here's what it helps with — and when to adjust it.",
    readMin: 5,
    difficulty: "Beginner",
    evidence: "Mixed evidence",
    evidenceNote:
      "Structured breaks are linked to reduced fatigue in some studies, but there is little evidence that 25 minutes is a special number. Treat the exact timing as a starting point, not a rule.",
    intro: [
      "Starting a long study session can feel overwhelming. The Pomodoro Technique, created by Francesco Cirillo in the 1980s, breaks work into short, timed blocks.",
    ],
    explanation: [
      "The classic version is 25 minutes of focused work, then a 5-minute break. After four blocks, take a longer 15–30 minute break.",
      "It helps mainly by lowering the barrier to start ('just 25 minutes'), making breaks deliberate, and making time visible. Some people find 25 minutes interrupts deep work; others find it too long. Adjust it.",
    ],
    steps: [
      { title: "Pick one task", body: "Write down a specific task, e.g. 'Solve exercises 1–6'." },
      { title: "Set the timer", body: "Start with 25 minutes. Phone away, notifications off." },
      { title: "Work until it rings", body: "If a distracting thought appears, jot it down and return to the task." },
      { title: "Take a real break", body: "Stand up, stretch, drink water. Avoid scrolling — it's hard to stop." },
      { title: "Review and adjust", body: "After a few days, try 40/10 or 50/10 if you keep wanting to continue." },
    ],
    example:
      "A student with a physics problem set uses four 25-minute blocks: two for problems 1–8, one for checking answers, one for reviewing mistakes, with 5-minute walks in between.",
    mistakes: [
      "Using breaks to check social media, which often turns 5 minutes into 30.",
      "Choosing vague tasks like 'study chemistry'.",
      "Forcing the timer to stop you when you're in a productive flow on complex work.",
    ],
    summary:
      "Pomodoro is a useful tool for starting and pacing work, not a scientifically optimal formula. Experiment with the lengths that suit you.",
    exercise: "Run two Pomodoros today on a single, clearly defined task. Afterwards, note whether the length felt too short, right, or too long.",
    technique: { title: "Pomodoro block", notes: "25 min focus, 5 min break. One clearly defined task per block.", goalType: "custom", target: 4 },
  },
  {
    slug: "difficult-subjects",
    title: "How to Study Difficult Subjects",
    category: "Effective Problem-Solving",
    tags: ["problem solving", "worked examples", "understanding"],
    description: "A step-by-step approach for the subjects that make you want to close the book.",
    readMin: 7,
    difficulty: "Intermediate",
    evidence: "Research-supported",
    evidenceNote:
      "Worked examples (Sweller's cognitive load research), self-explanation, and interleaved practice all have experimental support, particularly in maths and science.",
    intro: [
      "When a subject feels hard, the usual reaction is to read the chapter again, hoping it will eventually click. Usually it doesn't.",
      "Difficult subjects require you to break problems into smaller parts and actively practise them.",
    ],
    explanation: [
      "Hard topics often overload working memory. Studying worked examples first reduces this load. Explaining each step to yourself ('why does this step follow?') builds understanding.",
      "Once you understand examples, move to solving problems yourself and mixing different problem types (interleaving), which helps you learn to choose the right method.",
    ],
    steps: [
      { title: "Find the prerequisites", body: "List what you need to know first. Gaps in basics are often the real problem." },
      { title: "Study a worked example", body: "Go through a solved problem line by line." },
      { title: "Self-explain every step", body: "Say or write why each step is taken." },
      { title: "Solve a similar problem alone", body: "Cover the example and attempt a near-identical problem." },
      { title: "Mix problem types", body: "Once comfortable, practise a shuffled set of different problem types." },
    ],
    example:
      "Struggling with integration: first revise derivatives (prerequisite), study 2 worked substitution examples, explain why each substitution was chosen, then solve 3 similar problems, then a mixed set of substitution and by-parts problems.",
    mistakes: [
      "Jumping straight to hard problems without understanding examples.",
      "Copying solutions without explaining the reasoning.",
      "Practising only one problem type at a time forever.",
      "Giving up after the first wrong attempt — errors are information.",
    ],
    summary: "Fix the basics, learn from worked examples, explain each step, then practise independently with mixed problems.",
    exercise: "Take one problem you got wrong recently. Write a step-by-step explanation of the correct solution as if teaching a classmate.",
    technique: { title: "Worked examples + self-explanation", notes: "Study 2 worked examples, explain each step, then solve similar problems alone.", goalType: "questions", target: 10 },
  },
  {
    slug: "stop-procrastinating",
    title: "How to Stop Procrastinating and Start Studying",
    category: "Beating Procrastination",
    tags: ["motivation", "habits", "starting"],
    description: "Procrastination is usually about emotions, not laziness. Here's how to get started anyway.",
    readMin: 6,
    difficulty: "Beginner",
    evidence: "Mixed evidence",
    evidenceNote:
      "Research (e.g. Sirois & Pychyl) links procrastination to short-term mood regulation. Implementation intentions ('if–then' plans) are supported by meta-analyses (Gollwitzer & Sheeran, 2006). Other tips here are general advice.",
    intro: [
      "You know you should study, you have time, but you still end up doing something else. This is extremely common.",
      "Procrastination is often a way to avoid unpleasant feelings — boredom, anxiety, or fear of failing — rather than a lack of discipline.",
    ],
    explanation: [
      "Because the problem is emotional, the solution is to make starting feel smaller and less threatening, and to plan in advance when and where you will work.",
    ],
    steps: [
      { title: "Shrink the first step", body: "Instead of 'study biology', start with 'open the textbook to page 42 and read one paragraph'." },
      { title: "Use an if–then plan", body: "'If it is 5 pm and I've finished eating, then I sit at my desk and open my notes.'" },
      { title: "Remove friction", body: "Phone in another room, materials ready the night before." },
      { title: "Use a 10-minute rule", body: "Commit to just 10 minutes. You can stop after, but most people continue." },
      { title: "Be kind after slipping", body: "Self-forgiveness after procrastinating is associated with less procrastination later." },
    ],
    example:
      "Sara keeps delaying her history essay. She writes: 'If it's 4 pm on Tuesday, then I'll write three bullet points for my introduction at the library.' She does it, and continues for 40 minutes.",
    mistakes: [
      "Waiting to 'feel motivated' before starting.",
      "Planning huge sessions that feel intimidating.",
      "Harsh self-criticism, which increases avoidance.",
    ],
    summary: "Make the first step tiny, decide in advance when and where you'll start, and remove distractions.",
    exercise: "Write one if–then plan for tomorrow's study session, including a time, place, and a very small first action.",
    technique: { title: "10-minute start", notes: "Commit to 10 minutes on the smallest possible first step.", goalType: "custom", target: 1 },
  },
  {
    slug: "critical-thinking",
    title: "How to Develop Critical and Logical Thinking",
    category: "Critical and Logical Thinking",
    tags: ["reasoning", "arguments", "evidence"],
    description: "Practical habits for evaluating claims, spotting weak arguments, and reasoning clearly.",
    readMin: 7,
    difficulty: "Intermediate",
    evidence: "General advice",
    evidenceNote:
      "Explicit instruction in critical thinking shows modest positive effects in meta-analyses (Abrami et al., 2015), but transfer between subjects is limited. These are practical habits, not a guaranteed method.",
    intro: [
      "Critical thinking means evaluating information carefully before accepting it. It's useful in every subject — from analysing a poem to designing an experiment.",
    ],
    explanation: [
      "Most arguments have a claim, reasons, and evidence. Thinking critically means identifying each part and asking whether the reasons actually support the claim.",
      "Logical thinking adds structure: checking whether conclusions follow from premises, and noticing common fallacies like false cause or generalising from one example.",
    ],
    steps: [
      { title: "Identify the claim", body: "What exactly is being argued? Write it in one sentence." },
      { title: "List the reasons and evidence", body: "What supports the claim? Is it data, an expert, an anecdote?" },
      { title: "Ask what's missing", body: "What alternative explanations exist? What would change your mind?" },
      { title: "Check the logic", body: "Does the conclusion actually follow? Correlation is not causation." },
      { title: "Argue the other side", body: "Write the strongest counter-argument you can." },
    ],
    example:
      "Claim: 'Students who eat breakfast get better grades, so breakfast improves grades.' Missing: maybe families with more time for breakfast also have other advantages. The evidence shows correlation, not causation.",
    mistakes: [
      "Accepting claims because they match what you already believe.",
      "Rejecting everything — critical thinking is evaluation, not cynicism.",
      "Confusing a confident tone with strong evidence.",
    ],
    summary: "Break arguments into claim, reasons, and evidence; look for alternatives; and practise arguing the opposite side.",
    exercise: "Find a headline today that makes a causal claim. Write the claim, the evidence, and one alternative explanation.",
  },
  {
    slug: "exam-preparation",
    title: "How to Prepare for Exams Effectively",
    category: "Exam Preparation",
    tags: ["exams", "practice tests", "planning"],
    description: "A realistic plan for the weeks before an exam — built around practice, not panic.",
    readMin: 7,
    difficulty: "Intermediate",
    evidence: "Research-supported",
    evidenceNote:
      "Practice testing and distributed practice were rated the two highest-utility techniques by Dunlosky et al. (2013). Sleep's role in memory consolidation is well established.",
    intro: [
      "Exam preparation often turns into last-minute cramming. A few weeks of structured preparation gives better results with less stress.",
    ],
    explanation: [
      "The best preparation resembles the exam itself: answering questions under realistic conditions. Combine this with spaced review and enough sleep.",
    ],
    steps: [
      { title: "Map the syllabus (3–4 weeks out)", body: "List every topic and rate your confidence 1–5." },
      { title: "Schedule spaced reviews", body: "Plan to revisit each topic at least three times before the exam." },
      { title: "Do past papers early", body: "Start practice questions in week 2, not the night before." },
      { title: "Analyse mistakes", body: "Keep an error log: what went wrong and why." },
      { title: "Simulate the exam", body: "In the final week, do a timed paper with no notes." },
      { title: "Protect sleep", body: "Sleep the night before is more useful than late-night cramming." },
    ],
    example:
      "Three weeks before a chemistry exam: week 1 review low-confidence topics with active recall; week 2 topic-specific past questions; week 3 two full timed papers, error log review, early nights.",
    mistakes: [
      "Spending most time on topics you already know because it feels good.",
      "Reading the textbook instead of answering questions.",
      "All-nighters before the exam.",
    ],
    summary: "Start early, test yourself repeatedly, learn from mistakes, and simulate exam conditions.",
    exercise: "List every topic for your next exam and rate your confidence 1–5. Plan your next session around the lowest-rated topic.",
    technique: { title: "Past-paper practice", notes: "Timed past-paper questions, then fill in the error log.", goalType: "questions", target: 20 },
  },
  {
    slug: "common-mistakes",
    title: "How to Avoid Common Study Mistakes",
    category: "Healthy Study Habits",
    tags: ["habits", "illusions of competence", "highlighting"],
    description: "Six habits that feel productive but often aren't — and what to do instead.",
    readMin: 5,
    difficulty: "Beginner",
    evidence: "Research-supported",
    evidenceNote:
      "Dunlosky et al. (2013) rated highlighting and re-reading as 'low utility'. Effects of multitasking on learning are documented in several studies.",
    intro: ["Many popular study habits create an 'illusion of competence': they feel productive but don't lead to lasting learning."],
    explanation: [
      "The common theme is passive versus active learning. Effective study usually feels harder in the moment — that difficulty is often a sign that learning is happening.",
    ],
    steps: [
      { title: "Re-reading → recall", body: "Instead of re-reading, close the book and test yourself." },
      { title: "Highlighting everything → questions", body: "Write questions in the margin instead of colouring the page." },
      { title: "Cramming → spacing", body: "Spread the same hours across several days." },
      { title: "Multitasking → single-tasking", body: "Switching between tasks and messages has a cost." },
      { title: "Copying notes → summarising", body: "Rewrite ideas in your own words, shorter than the original." },
      { title: "Skipping sleep → protecting it", body: "Sleep helps consolidate what you learned." },
    ],
    example:
      "Omar used to spend 3 hours highlighting his notes. Now he spends 1 hour making questions and 1 hour answering them — and remembers more in his next test.",
    mistakes: ["Judging study quality by how many hours you spent.", "Assuming that a smooth, easy session was an effective one."],
    summary: "Swap passive habits for active ones: recall, spacing, single-tasking, and sleep.",
    exercise: "Look at your last study session. Which of the six mistakes did you make? Choose one to replace this week.",
  },
  {
    slug: "smartphone-distractions",
    title: "Managing Smartphone Distractions While Studying",
    category: "Smartphone Distractions",
    tags: ["phone", "focus", "environment"],
    description: "Simple ways to stop your phone from quietly eating your study time.",
    readMin: 4,
    difficulty: "Beginner",
    evidence: "Mixed evidence",
    evidenceNote:
      "Some studies (e.g. Ward et al., 2017) suggested a phone's mere presence reduces available cognitive capacity, though later replications were mixed. Reducing notifications is low-cost general advice.",
    intro: ["A single notification can pull you out of a task for far longer than the time it takes to read it."],
    explanation: [
      "Phones are designed to capture attention. Rather than relying on willpower, change your environment so the phone is harder to reach.",
    ],
    steps: [
      { title: "Out of sight", body: "Put the phone in another room or a bag, not face-down on your desk." },
      { title: "Silence notifications", body: "Use Do Not Disturb or a focus mode for the session." },
      { title: "Batch checking", body: "Check messages only during planned breaks." },
      { title: "Track it", body: "Notice how often you reach for the phone — awareness alone helps." },
    ],
    example: "During a 50-minute session, Lina leaves her phone in the kitchen with Do Not Disturb on, and checks it only in her 10-minute break.",
    mistakes: ["Keeping the phone 'just in case' on the desk.", "Using the phone as a timer — it tempts you to check apps."],
    summary: "Make your phone harder to reach and silence it during study time.",
    exercise: "Try one session today with your phone in another room. Afterwards, note how it felt compared to usual.",
  },
];

export const getArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);

export function relatedArticles(a: Article, n = 3) {
  return ARTICLES.filter((x) => x.slug !== a.slug)
    .map((x) => ({ x, score: (x.category === a.category ? 3 : 0) + x.tags.filter((t) => a.tags.includes(t)).length }))
    .sort((p, q) => q.score - p.score)
    .slice(0, n)
    .map((p) => p.x);
}
