import { useEffect } from "react";
import { useStore } from "./store";

export type Lang = "en" | "ar" | "de" | "fr";
export const LANGS: { code: Lang; name: string; native: string; dir: "ltr" | "rtl" }[] = [
  { code: "en", name: "English", native: "English", dir: "ltr" },
  { code: "ar", name: "Arabic", native: "العربية", dir: "rtl" },
  { code: "de", name: "German", native: "Deutsch", dir: "ltr" },
  { code: "fr", name: "French", native: "Français", dir: "ltr" },
];

// [Arabic, German, French] keyed by the English text.
const DICT: Record<string, [string, string, string]> = {
  Dashboard: ["لوحة التحكم", "Übersicht", "Tableau de bord"],
  "Focus Session": ["جلسة تركيز", "Fokus-Sitzung", "Session de concentration"],
  Study: ["الدراسة", "Lernen", "Études"],
  Articles: ["المقالات", "Artikel", "Articles"],
  "Self-Test": ["اختبار ذاتي", "Selbsttest", "Auto-évaluation"],
  "App Log": ["سجل التطبيقات", "App-Protokoll", "Journal des applis"],
  "Learning Profile": ["ملف التعلم", "Lernprofil", "Profil d'apprentissage"],
  Progress: ["التقدم", "Fortschritt", "Progrès"],
  Settings: ["الإعدادات", "Einstellungen", "Paramètres"],
  Languages: ["اللغات", "Sprachen", "Langues"],
  "Voice Assistant": ["المساعد الصوتي", "Sprachassistent", "Assistant vocal"],
  "Focus Intelligence": ["ذكاء التركيز", "Fokus-Intelligenz", "Intelligence de concentration"],
  Collapse: ["طي", "Einklappen", "Réduire"],
  "Focus Dashboard": ["لوحة التركيز", "Fokus-Übersicht", "Tableau de concentration"],
  "Start Session": ["ابدأ الجلسة", "Sitzung starten", "Démarrer la session"],
  "Core feature": ["الميزة الأساسية", "Kernfunktion", "Fonction principale"],
  Activity: ["النشاط", "Aktivität", "Activité"],
  "Long-term": ["على المدى الطويل", "Langfristig", "Long terme"],
  Preferences: ["التفضيلات", "Präferenzen", "Préférences"],
  Workspace: ["مساحة العمل", "Arbeitsbereich", "Espace de travail"],
  "Active recall": ["الاسترجاع النشط", "Aktives Abrufen", "Rappel actif"],
  "Learning Preferences Assessment": ["تقييم تفضيلات التعلم", "Lernpräferenz-Test", "Évaluation des préférences d'apprentissage"],
  "Discover How You Prefer to Learn": ["اكتشف كيف تفضّل التعلم", "Entdecke, wie du am liebsten lernst", "Découvrez comment vous préférez apprendre"],
  "Your Learning Preferences": ["تفضيلات التعلم لديك", "Deine Lernpräferenzen", "Vos préférences d'apprentissage"],
  "On-device face tracking estimates visual attention. No video is stored or uploaded.": ["تتبّع الوجه على جهازك يقدّر الانتباه البصري. لا يتم حفظ أو رفع أي فيديو.", "Gesichtserkennung auf dem Gerät schätzt die visuelle Aufmerksamkeit. Kein Video wird gespeichert oder hochgeladen.", "Le suivi du visage sur l'appareil estime l'attention visuelle. Aucune vidéo n'est enregistrée ni envoyée."],
  "Built only from your saved sessions and tasks.": ["مبني فقط من جلساتك ومهامك المحفوظة.", "Nur aus deinen gespeicherten Sitzungen und Aufgaben.", "Basé uniquement sur vos sessions et tâches enregistrées."],
  "Decide which sites and apps are for studying and which are time-wasters.": ["حدّد أي المواقع والتطبيقات للدراسة وأيها مضيعة للوقت.", "Lege fest, welche Seiten und Apps zum Lernen sind und welche Zeitfresser.", "Choisissez quels sites et applis servent à étudier et lesquels font perdre du temps."],
  "Define goals and track what you complete. Task progress is self-reported and separate from attention estimates.": ["حدّد أهدافك وتابع ما تنجزه. تقدّم المهام يُسجَّل بنفسك ومنفصل عن تقديرات الانتباه.", "Setze Ziele und verfolge, was du erledigst. Der Aufgabenfortschritt ist selbst angegeben und getrennt von der Aufmerksamkeitsschätzung.", "Définissez des objectifs et suivez ce que vous accomplissez. La progression est déclarée par vous et distincte des estimations d'attention."],
  "Say what you studied and get questions to check what you remember.": ["اكتب ما درسته واحصل على أسئلة لتختبر ما تتذكره.", "Sag, was du gelernt hast, und erhalte Fragen, um dein Wissen zu prüfen.", "Indiquez ce que vous avez étudié et recevez des questions pour vérifier vos connaissances."],
  "Answer a few questions about how you like to study. Discover your preferences and explore techniques that may work well for you.": ["أجب عن بعض الأسئلة حول طريقتك في الدراسة. اكتشف تفضيلاتك وتقنيات قد تناسبك.", "Beantworte ein paar Fragen zu deinem Lernstil. Entdecke deine Präferenzen und passende Techniken.", "Répondez à quelques questions sur votre façon d'étudier. Découvrez vos préférences et des techniques adaptées."],
  "Live Attention Timeline": ["مخطط الانتباه المباشر", "Live-Aufmerksamkeitsverlauf", "Chronologie de l'attention en direct"],
  "Session Summary": ["ملخص الجلسة", "Sitzungsübersicht", "Résumé de la session"],
  "Session history": ["سجل الجلسات", "Sitzungsverlauf", "Historique des sessions"],
  "Live indicators": ["المؤشرات المباشرة", "Live-Anzeigen", "Indicateurs en direct"],
  "Open a study app": ["افتح تطبيق دراسة", "Lern-App öffnen", "Ouvrir une appli d'étude"],
  "New study task": ["مهمة دراسية جديدة", "Neue Lernaufgabe", "Nouvelle tâche d'étude"],
  "Your tasks": ["مهامك", "Deine Aufgaben", "Vos tâches"],
  "Add a site or app": ["أضف موقعًا أو تطبيقًا", "Seite oder App hinzufügen", "Ajouter un site ou une appli"],
  Appearance: ["المظهر", "Darstellung", "Apparence"],
  "Attention Settings": ["إعدادات الانتباه", "Aufmerksamkeitseinstellungen", "Paramètres d'attention"],
  "Study Preferences": ["تفضيلات الدراسة", "Lernvorlieben", "Préférences d'étude"],
  "Past self-tests": ["الاختبارات السابقة", "Frühere Selbsttests", "Auto-évaluations passées"],
  "Recommended articles": ["مقالات مقترحة", "Empfohlene Artikel", "Articles recommandés"],
  "Weekly activity": ["النشاط الأسبوعي", "Wöchentliche Aktivität", "Activité hebdomadaire"],
  "Attention timeline": ["مخطط الانتباه", "Aufmerksamkeitsverlauf", "Chronologie de l'attention"],
  Breakdown: ["التفاصيل", "Aufschlüsselung", "Détail"],
  History: ["السجل", "Verlauf", "Historique"],
  "Attentive Time": ["وقت الانتباه", "Aufmerksame Zeit", "Temps attentif"],
  "Total Session Time": ["إجمالي وقت الجلسة", "Gesamte Sitzungszeit", "Durée totale"],
  "Blink Rate": ["معدل الرمش", "Blinzelrate", "Fréquence de clignement"],
  "Screen-Directed Attention": ["الانتباه نحو الشاشة", "Bildschirmaufmerksamkeit", "Attention vers l'écran"],
  "Session Status": ["حالة الجلسة", "Sitzungsstatus", "État de la session"],
  "Sessions Saved": ["الجلسات المحفوظة", "Gespeicherte Sitzungen", "Sessions enregistrées"],
  Attentive: ["منتبه", "Aufmerksam", "Attentif"],
  "Valid observation": ["ملاحظة صالحة", "Gültige Beobachtung", "Observation valide"],
  Blinks: ["الرمشات", "Blinzeln", "Clignements"],
  "Screen-directed": ["نحو الشاشة", "Zum Bildschirm", "Vers l'écran"],
  "No face": ["لا يوجد وجه", "Kein Gesicht", "Aucun visage"],
  "Tab inactive": ["التبويب غير نشط", "Tab inaktiv", "Onglet inactif"],
  Paused: ["متوقف مؤقتًا", "Pausiert", "En pause"],
  "Tracking unavailable": ["التتبع غير متاح", "Tracking nicht verfügbar", "Suivi indisponible"],
  "Sessions completed": ["الجلسات المكتملة", "Abgeschlossene Sitzungen", "Sessions terminées"],
  "Total study time": ["إجمالي وقت الدراسة", "Gesamte Lernzeit", "Temps d'étude total"],
  "Tasks completed": ["المهام المكتملة", "Erledigte Aufgaben", "Tâches terminées"],
  "Choose the language for the app's menus and headings.": ["اختر لغة القوائم والعناوين في التطبيق.", "Wähle die Sprache für Menüs und Überschriften.", "Choisissez la langue des menus et des titres."],
  "Talk to your study tutor. Ask about any topic, get quizzed out loud, or ask about your focus stats and tasks.": ["تحدّث مع مدرّسك. اسأل عن أي موضوع، أو اطلب اختبارًا صوتيًا، أو اسأل عن إحصائيات تركيزك ومهامك.", "Sprich mit deinem Lerncoach. Frag zu jedem Thema, lass dich mündlich abfragen oder frag nach deinen Fokuswerten und Aufgaben.", "Parlez à votre tuteur. Posez des questions sur un sujet, faites-vous interroger à l'oral ou demandez vos statistiques et tâches."],
};

const IDX: Record<Exclude<Lang, "en">, 0 | 1 | 2> = { ar: 0, de: 1, fr: 2 };

export function translate(text: string, lang: Lang) {
  return lang === "en" ? text : DICT[text]?.[IDX[lang]] ?? text;
}

export function useLang() {
  return useStore<Lang>("language", "en");
}

export function useT() {
  const [lang] = useLang();
  return (text: string) => translate(text, lang);
}

/** Applies lang and text direction (RTL for Arabic) to the page. */
export function useApplyLang() {
  const [lang] = useLang();
  useEffect(() => {
    const info = LANGS.find((l) => l.code === lang) ?? LANGS[0];
    document.documentElement.lang = info.code;
    document.documentElement.dir = info.dir;
  }, [lang]);
}
