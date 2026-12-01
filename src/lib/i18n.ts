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

  "Learn About Audio": ["تعلّم عن الصوت", "Audio kennenlernen", "Découvrir l'audio"],
  "Understand Your Focus": ["افهم تركيزك", "Verstehe deinen Fokus", "Comprendre votre concentration"],
  "How Binaural Beats Work": ["كيف تعمل النبضات ثنائية الأذن", "Wie binaurale Beats funktionieren", "Comment fonctionnent les battements binauraux"],
  "A sound difference, not a brainwave recording.": ["اختلاف صوتي، وليس تسجيلًا لموجات الدماغ.", "Ein Klangunterschied, keine Aufzeichnung von Gehirnwellen.", "Une différence sonore, pas un enregistrement des ondes cérébrales."],
  "When each ear hears a slightly different tone, the brain may perceive a rhythmic beat at the difference between them.": ["عندما تسمع كل أذن نغمة مختلفة قليلًا، قد يدرك الدماغ إيقاعًا يساوي الفرق بينهما.", "Hört jedes Ohr einen leicht anderen Ton, kann das Gehirn einen Rhythmus in Höhe der Differenz wahrnehmen.", "Lorsque chaque oreille entend un ton légèrement différent, le cerveau peut percevoir un rythme correspondant à leur différence."],
  "Left ear": ["الأذن اليسرى", "Linkes Ohr", "Oreille gauche"],
  "Right ear": ["الأذن اليمنى", "Rechtes Ohr", "Oreille droite"],
  "Perceived difference": ["الفرق المُدرَك", "Wahrgenommene Differenz", "Différence perçue"],
  "Illustrative waveform; frequencies are compressed so the difference is visible.": ["رسم توضيحي للموجة؛ الترددات مضغوطة لإظهار الفرق.", "Veranschaulichende Wellenform; die Frequenzen sind zur Sichtbarkeit komprimiert.", "Forme d'onde illustrative ; les fréquences sont compressées pour rendre la différence visible."],
  "Stereo headphones are needed for the intended effect.": ["تحتاج إلى سماعات ستيريو للتأثير المقصود.", "Für den beabsichtigten Effekt werden Stereo-Kopfhörer benötigt.", "Un casque stéréo est nécessaire pour l'effet recherché."],
  "Understanding Frequencies": ["فهم الترددات", "Frequenzen verstehen", "Comprendre les fréquences"],
  "Relaxed wakefulness": ["يقظة هادئة", "Entspannte Wachheit", "Éveil détendu"],
  "Calm reading and general studying": ["القراءة الهادئة والدراسة العامة", "Ruhiges Lesen und allgemeines Lernen", "Lecture calme et étude générale"],
  "Research is mixed; a perceived beat does not guarantee a change in attention.": ["نتائج الأبحاث متباينة؛ الإيقاع المُدرَك لا يضمن تغير الانتباه.", "Die Forschungsergebnisse sind gemischt; ein wahrgenommener Beat garantiert keine Veränderung der Aufmerksamkeit.", "Les résultats sont mitigés ; un battement perçu ne garantit pas de changement d'attention."],
  "Alertness and active thinking": ["اليقظة والتفكير النشط", "Wachheit und aktives Denken", "Vigilance et pensée active"],
  "Analytical work and problem-solving": ["العمل التحليلي وحل المشكلات", "Analytische Arbeit und Problemlösung", "Travail analytique et résolution de problèmes"],
  "Studies vary in methods and results; it is not a proven performance aid.": ["تختلف الدراسات في منهجها ونتائجها؛ ولم تثبت كوسيلة لتحسين الأداء.", "Studien unterscheiden sich in Methoden und Ergebnissen; eine Leistungssteigerung ist nicht belegt.", "Les études varient en méthodes et résultats ; l'amélioration des performances n'est pas prouvée."],
  "Higher-frequency brain activity": ["نشاط دماغي بتردد أعلى", "Höherfrequente Gehirnaktivität", "Activité cérébrale à fréquence plus élevée"],
  "Optional experiment for complex cognitive tasks": ["تجربة اختيارية للمهام المعرفية المعقدة", "Optionales Experiment für komplexe Denkaufgaben", "Expérience facultative pour les tâches cognitives complexes"],
  "Evidence for cognitive benefits from binaural gamma stimulation remains uncertain.": ["لا تزال الأدلة على الفوائد المعرفية لتحفيز غاما ثنائي الأذن غير مؤكدة.", "Belege für kognitive Vorteile binauraler Gamma-Stimulation sind weiterhin unsicher.", "Les preuves de bénéfices cognitifs de la stimulation gamma binaurale restent incertaines."],
  "Drowsiness and relaxation": ["النعاس والاسترخاء", "Schläfrigkeit und Entspannung", "Somnolence et relaxation"],
  "Optional relaxation breaks; not the default for demanding study": ["استراحات استرخاء اختيارية؛ ليست الخيار الافتراضي للدراسة المكثفة", "Optionale Entspannungspausen; nicht die Standardwahl für anspruchsvolles Lernen", "Pauses de relaxation facultatives ; pas le choix par défaut pour étudier intensément"],
  "People respond differently; this is not a reliable way to induce a brain state.": ["يستجيب الأشخاص بطرق مختلفة؛ ولا تعد هذه طريقة موثوقة لاستحضار حالة دماغية.", "Menschen reagieren unterschiedlich; dies ist keine zuverlässige Methode, einen Gehirnzustand herbeizuführen.", "Les réactions varient ; ce n'est pas une méthode fiable pour induire un état cérébral."],
  "Find Your Study Combination": ["اعثر على مزيج الدراسة المناسب", "Finde deine Lernkombination", "Trouvez votre combinaison d'étude"],
  "Choose an activity": ["اختر نشاطًا", "Aktivität auswählen", "Choisir une activité"],
  "Deep reading": ["قراءة معمقة", "Intensives Lesen", "Lecture approfondie"],
  Mathematics: ["الرياضيات", "Mathematik", "Mathématiques"],
  Memorization: ["الحفظ", "Auswendiglernen", "Mémorisation"],
  Writing: ["الكتابة", "Schreiben", "Rédaction"],
  "Scientific research": ["البحث العلمي", "Wissenschaftliche Recherche", "Recherche scientifique"],
  "General studying": ["الدراسة العامة", "Allgemeines Lernen", "Étude générale"],
  Relaxation: ["الاسترخاء", "Entspannung", "Relaxation"],
  "Suggested frequency": ["التردد المقترح", "Empfohlene Frequenz", "Fréquence suggérée"],
  "Gentle rain": ["مطر هادئ", "Sanfter Regen", "Pluie douce"],
  "Forest ambience": ["أجواء الغابة", "Waldatmosphäre", "Ambiance de forêt"],
  "Ocean waves": ["أمواج المحيط", "Meereswellen", "Vagues de l'océan"],
  "No ambient sound": ["بدون صوت محيط", "Kein Umgebungsgeräusch", "Sans ambiance sonore"],
  "Recommended volume": ["مستوى الصوت المقترح", "Empfohlene Lautstärke", "Volume conseillé"],
  "Suggested duration": ["المدة المقترحة", "Empfohlene Dauer", "Durée suggérée"],
  "Why this combination": ["سبب اختيار هذا المزيج", "Warum diese Kombination", "Pourquoi cette combinaison"],
  "Apply to Focus Session": ["تطبيق على جلسة التركيز", "Auf Fokus-Sitzung anwenden", "Appliquer à la session de concentration"],
  "These are experimental starting suggestions, not scientifically proven optimal pairings.": ["هذه اقتراحات تجريبية للبدء وليست تركيبات مثالية مثبتة علميًا.", "Dies sind experimentelle Startvorschläge, keine wissenschaftlich belegten optimalen Kombinationen.", "Ce sont des suggestions expérimentales, pas des associations optimales scientifiquement prouvées."],
  "Scientific Evidence & Safety": ["الأدلة العلمية والسلامة", "Wissenschaftliche Erkenntnisse & Sicherheit", "Données scientifiques et sécurité"],
  "Binaural beats do not guarantee changes in concentration. Research findings are mixed, and students may respond differently.": ["لا تضمن النبضات ثنائية الأذن تغير التركيز. نتائج الأبحاث متباينة وقد تختلف استجابة الطلاب.", "Binaurale Beats garantieren keine Konzentrationsänderung. Die Forschung ist uneinheitlich und Lernende können unterschiedlich reagieren.", "Les battements binauraux ne garantissent pas de changement de concentration. Les résultats sont mitigés et les réactions varient."],
  "They are not a substitute for studying, sleep, or breaks. Keep sound comfortable and stop whenever you want.": ["لا تحل محل الدراسة أو النوم أو الاستراحات. اضبط الصوت لمستوى مريح وأوقفه متى شئت.", "Sie ersetzen weder Lernen noch Schlaf oder Pausen. Halte die Lautstärke angenehm und stoppe jederzeit.", "Ils ne remplacent ni l'étude, ni le sommeil, ni les pauses. Gardez un volume confortable et arrêtez à tout moment."],
  "Cognify does not measure brainwave activity.": ["لا يقيس Cognify نشاط موجات الدماغ.", "Cognify misst keine Gehirnwellenaktivität.", "Cognify ne mesure pas l'activité des ondes cérébrales."],
  "The sound textures are synthesized in your browser; no recording is uploaded.": ["تُنشأ المؤثرات الصوتية في متصفحك؛ ولا يتم رفع أي تسجيل.", "Die Klangtexturen werden im Browser erzeugt; es wird keine Aufnahme hochgeladen.", "Les textures sonores sont synthétisées dans votre navigateur ; aucun enregistrement n'est envoyé."],
  "Focus audio": ["صوت التركيز", "Fokus-Audio", "Audio de concentration"],
  "Use stereo headphones for the intended binaural effect. Keep playback at a comfortable volume.": ["استخدم سماعات ستيريو للتأثير ثنائي الأذن المقصود، واضبط الصوت لمستوى مريح.", "Verwende Stereo-Kopfhörer für den binauralen Effekt und halte die Lautstärke angenehm.", "Utilisez un casque stéréo pour l'effet binaural et gardez un volume confortable."],
  "Binaural beat difference": ["فرق النبض ثنائي الأذن", "Differenz des binauralen Beats", "Différence du battement binaural"],
  "Ambient sound": ["الصوت المحيط", "Umgebungsgeräusch", "Ambiance sonore"],
  Volume: ["مستوى الصوت", "Lautstärke", "Volume"],
  "Audio duration": ["مدة الصوت", "Audio-Dauer", "Durée audio"],
  "Start audio": ["تشغيل الصوت", "Audio starten", "Démarrer l'audio"],
  "Stop audio": ["إيقاف الصوت", "Audio stoppen", "Arrêter l'audio"],
  "Playing locally": ["يعمل محليًا", "Wird lokal abgespielt", "Lecture locale"],
  "Audio is off": ["الصوت متوقف", "Audio ist aus", "Audio désactivé"],
  "Audio could not start. Check your sound settings and try again.": ["تعذّر تشغيل الصوت. تحقّق من إعدادات الصوت وحاول مجددًا.", "Audio konnte nicht gestartet werden. Prüfe die Toneinstellungen und versuche es erneut.", "Impossible de démarrer l'audio. Vérifiez le son et réessayez."],
  "Listening — just talk": ["أنا أستمع — تحدث فقط", "Ich höre zu — sprich einfach", "Je vous écoute — parlez simplement"],
  "Connecting…": ["جارٍ الاتصال…", "Verbindung wird hergestellt…", "Connexion…"],
  "Ending call…": ["جارٍ إنهاء المكالمة…", "Anruf wird beendet…", "Fin de l'appel…"],
  "Press Start and allow your microphone": ["اضغط ابدأ واسمح باستخدام الميكروفون", "Drücke auf Start und erlaube den Mikrofonzugriff", "Appuyez sur Démarrer et autorisez le micro"],
  "Start talking": ["ابدأ التحدث", "Gespräch starten", "Commencer à parler"],
  Mute: ["كتم", "Stummschalten", "Couper le micro"],
  Unmute: ["إلغاء الكتم", "Stummschaltung aufheben", "Réactiver le micro"],
  "End call": ["إنهاء المكالمة", "Anruf beenden", "Terminer l'appel"],
  "Play voice": ["تشغيل الصوت", "Sprachausgabe abspielen", "Lire la voix"],
  Conversation: ["المحادثة", "Gespräch", "Conversation"],
  "What you and the assistant say will appear here.": ["سيظهر هنا ما تقوله أنت والمساعد.", "Was du und der Assistent sagen, erscheint hier.", "Vos paroles et celles de l'assistant apparaîtront ici."],
  You: ["أنت", "Du", "Vous"],
  Assistant: ["المساعد", "Assistent", "Assistant"],
  'Try: "Quiz me on photosynthesis", "How focused was I this week?" or "Make me a study plan for 3 days".': ["جرّب: «اختبرني في البناء الضوئي» أو «كيف كان تركيزي هذا الأسبوع؟» أو «ضع لي خطة دراسة لثلاثة أيام». ", 'Probiere: „Frag mich zur Photosynthese ab“, „Wie konzentriert war ich diese Woche?“ oder „Erstelle einen Lernplan für 3 Tage“.', 'Essayez : « Interroge-moi sur la photosynthèse », « Quel a été mon niveau de concentration cette semaine ? » ou « Fais-moi un programme de 3 jours ».'],
  "Writing starts in the Focus Session audio player.": ["يبدأ التشغيل من مشغل الصوت في جلسة التركيز.", "Die Wiedergabe startet im Audio-Player der Fokus-Sitzung.", "La lecture démarre depuis le lecteur audio de la session de concentration."],
  "User data from this browser is shared with the assistant only when you start a call.": ["تُشارك بيانات هذا المتصفح مع المساعد فقط عند بدء المكالمة.", "Daten aus diesem Browser werden erst beim Start eines Gesprächs mit dem Assistenten geteilt.", "Les données de ce navigateur ne sont partagées avec l'assistant qu'au démarrage d'un appel."],
  "Session audio": ["صوت الجلسة", "Sitzungs-Audio", "Audio de la session"],
  "Suggested pairing": ["التركيبة المقترحة", "Empfohlene Kombination", "Association suggérée"],
  "Apply settings and open Focus Session. Playback remains off until you start it there.": ["طبّق الإعدادات وافتح جلسة التركيز. يبقى الصوت متوقفًا حتى تشغّله هناك.", "Übernimm die Einstellungen und öffne die Fokus-Sitzung. Audio bleibt aus, bis du es dort startest.", "Appliquez les réglages et ouvrez la session. L'audio reste arrêté jusqu'à son démarrage."],
  "Focus audio controls": ["عناصر تحكم صوت التركيز", "Fokus-Audiosteuerung", "Commandes audio de concentration"],
  "No microphone permission is needed for audio playback.": ["لا تحتاج إلى إذن الميكروفون لتشغيل الصوت.", "Für die Audiowiedergabe ist keine Mikrofonfreigabe nötig.", "La lecture audio ne nécessite pas l'accès au micro."],
  "No focus data is sent until the user starts a voice call.": ["لا تُرسل بيانات التركيز حتى يبدأ المستخدم مكالمة صوتية.", "Fokusdaten werden erst beim Start eines Sprachanrufs gesendet.", "Aucune donnée de concentration n'est envoyée avant le démarrage d'un appel vocal."],
  "Study tutor and app helper": ["مدرّس ومساعد للتطبيق", "Lerncoach und App-Hilfe", "Tuteur et aide de l'application"],
  "Ask a study question or request an out-loud quiz.": ["اطرح سؤالًا دراسيًا أو اطلب اختبارًا شفهيًا.", "Stelle eine Lernfrage oder bitte um ein Quiz zum Mitsprechen.", "Posez une question d'étude ou demandez un quiz oral."],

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
