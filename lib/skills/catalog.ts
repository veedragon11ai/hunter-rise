export type SkillDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type SkillModule = {
  id: string;
  trackId: string;
  order: number;
  title: string;
  durationMin: number;
  difficulty: SkillDifficulty;
  objective: string;
  sections: { heading: string; body: string }[];
  practice: string[];
  masteryCheck: string;
  xpReward: number;
};

export type SkillTrack = {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  difficulty: SkillDifficulty;
  moduleCount: number;
  description: string;
};

export const SKILL_TRACKS: SkillTrack[] = [
  { id: 'spanish_a1', title: 'Spanish', subtitle: 'Survival → A1', emoji: '🇪🇸', difficulty: 'beginner', moduleCount: 5, description: 'Greetings, numbers, present tense, directions, daily routine.' },
  { id: 'hindi_script', title: 'Hindi', subtitle: 'Devanagari basics', emoji: '🇮🇳', difficulty: 'beginner', moduleCount: 4, description: 'Vowels, consonants, conjuncts, read simple words.' },
  { id: 'japanese_hira', title: 'Japanese', subtitle: 'Hiragana camp', emoji: '🇯🇵', difficulty: 'beginner', moduleCount: 5, description: 'Full hiragana + core particles in 5×30 min blocks.' },
  { id: 'python_scripts', title: 'Python', subtitle: 'Automation lite', emoji: '🐍', difficulty: 'beginner', moduleCount: 5, description: 'Variables, loops, files, APIs mindset, mini project.' },
  { id: 'public_speak', title: 'Public speaking', subtitle: 'Stage calm', emoji: '🎤', difficulty: 'intermediate', moduleCount: 3, description: 'Breath, structure, delivery reps.' },
  { id: 'meditation', title: 'Meditation', subtitle: 'Attention gym', emoji: '🧘', difficulty: 'beginner', moduleCount: 3, description: 'Posture, breath anchor, body scan, daily habit.' },
  { id: 'finance_in', title: 'Personal finance', subtitle: 'India basics', emoji: '💰', difficulty: 'beginner', moduleCount: 4, description: 'Budget, emergency fund, SIP mindset, tax awareness.' },
  { id: 'guitar chords', title: 'Guitar', subtitle: 'Open chords', emoji: '🎸', difficulty: 'beginner', moduleCount: 4, description: 'Posture, C/G/D/Em, changes, strum patterns.' },
  { id: 'kotlin_mobile', title: 'Kotlin', subtitle: 'Android peek', emoji: '📱', difficulty: 'intermediate', moduleCount: 4, description: 'Syntax, null safety, composables intro, tiny app idea.' },
  { id: 'nutrition_labels', title: 'Nutrition literacy', subtitle: 'Read labels', emoji: '🥗', difficulty: 'beginner', moduleCount: 3, description: 'Macros, protein targets, meal timing for training.' },
];

function mod(
  trackId: string,
  order: number,
  title: string,
  objective: string,
  sections: SkillModule['sections'],
  practice: string[],
  masteryCheck: string,
  durationMin = 30,
  difficulty: SkillDifficulty = 'beginner',
  xpReward = 120
): SkillModule {
  return {
    id: `${trackId}_m${order}`,
    trackId,
    order,
    title,
    durationMin,
    difficulty,
    objective,
    sections,
    practice,
    masteryCheck,
    xpReward,
  };
}

export const SKILL_MODULES: SkillModule[] = [
  // Spanish ×5
  mod('spanish_a1', 1, 'Greetings & politeness', 'Handle hello/goodbye/thanks in 10 real phrases.', [
    { heading: 'Core phrases', body: 'Hola · Buenos días/tardes/noches · Por favor · Gracias · De nada · Perdón · ¿Cómo estás? · Muy bien · Adiós · Hasta luego.' },
    { heading: 'Sound tips', body: 'Roll lightly on RR only when native; clarity beats accent. Stress usually on second-to-last syllable (par-TEE-das rule).' },
    { heading: 'Culture', body: 'Use tú with friends, usted in formal shops in LATAM/Spain varies — default polite until offered tú.' },
  ], ['Shadow 10 phrases aloud 3×', 'Write 5 custom greetings for your day', 'Record voice, replay once'], 'Recite 8 phrases without notes.', 30),
  mod('spanish_a1', 2, 'Numbers & time', 'Count 0–100, tell time on the hour.', [
    { heading: 'Numbers', body: '0–15 unique; 16–19 dieci- pattern; twenties veinti-; pattern continues.' },
    { heading: 'Time', body: 'Son las + hour; media = half past; cuarto = quarter; de la mañana/tarde/noche.' },
  ], ['Drill 0–30 aloud', 'Set 5 phone alarms labeled in Spanish', 'Ask time from imaginary stranger'], 'Say your birth year and current time in Spanish.', 30),
  mod('spanish_a1', 3, 'Present tense -AR', 'Conjugate hablar, trabajar, estudiar.', [
    { heading: 'Pattern', body: '-o, -as, -a, -amos, -áis, -an. Remove -ar, add endings.' },
    { heading: 'Verbs', body: 'hablar, trabajar, estudiar, caminar, cocinar.' },
  ], ['10 sentences about your routine', 'Translate 5 English lines'], 'Conjugate 3 verbs for yo/tú/él.', 30, 'beginner'),
  mod('spanish_a1', 4, 'Directions', 'Ask where & understand left/right/straight.', [
    { heading: 'Phrases', body: '¿Dónde está…? · A la derecha/izquierda · Todo recto · Cerca/lejos · La calle…' },
  ], ['Draw map of your room, label in Spanish', 'Role-play asking for bathroom'], 'Give directions from home to nearest shop.', 30),
  mod('spanish_a1', 5, 'Daily routine story', '60-second routine monologue.', [
    { heading: 'Template', body: 'Me levanto… Desayuno… Trabajo… Entreno… Ceno… Duermo.' },
  ], ['Write 8-line paragraph', 'Read aloud under 60s', 'Swap 2 verbs to -er/-ir if known'], 'Deliver routine without notes.', 35, 'intermediate', 150),

  // Hindi script ×4
  mod('hindi_script', 1, 'Vowels (स्वर)', 'Read independent vowels अ–औ.', [
    { heading: 'Chars', body: 'अ आ इ ई उ ऊ ए ऐ ओ औ — memorize shapes; अ is schwa default in consonants.' },
  ], ['Write each vowel 5×', 'Flash: cover name → reveal'], 'Name all 13 vowels in order.', 30),
  mod('hindi_script', 2, 'Consonants row 1–3', 'क ख ग घ ङ … च छ ज झ ञ … ट ठ ड ढ ण', [
    { heading: 'Method', body: 'Learn in traditional varnamala groups; add stroke direction.' },
  ], ['10 min Anki-style self quiz', 'Read 20 syllables क+अ = का pattern'], 'Read 15 conjunct syllables.', 35),
  mod('hindi_script', 3, 'Conjuncts & matras', 'Combine consonants + matra vowel marks.', [
    { heading: 'Matras', body: 'ा ि ी ु ू े ै ो ौ — attach to consonant cluster.' },
  ], ['Decode 10 printed words from chart', 'Write your name in Devanagari'], 'Read 5 two-syllable words.', 30),
  mod('hindi_script', 4, 'First words', '10 survival words + signs.', [
    { heading: 'Words', body: 'नमस्ते, धन्यवाद, हाँ, नहीं, पानी, खाना, घर, स्टेशन, बाथरूम, मदद' },
  ], ['Label objects at home on sticky notes', 'Read aloud 3×'], 'Read 10 words cold.', 30),

  // Japanese hiragana ×5 (abbreviated structure - one full, others shorter)
  mod('japanese_hira', 1, 'Hiragana あ–た row', 'Write/read first 25 kana.', [
    { heading: 'Rows', body: 'あいうえお かきくけこ さしすせそ たちつてと — stroke order matters for legibility.' },
  ], ['Trace grid 3×', 'Audio drill a–i–u–e–o'], 'Read row aloud in 20s.', 30),
  mod('japanese_hira', 2, 'Hiragana な–ほ + ま行', 'Complete main grid.', [
    { heading: 'Rows', body: 'なにぬねの はひふへほ まみむめも' },
  ], ['Match flashcards', 'Copy 10 words in hiragana only'], '50-kana spot quiz 80% pass.', 30),
  mod('japanese_hira', 3, 'やわん + dakuten', 'がぎぐ… ぱぴぷ… っ ん', [
    { heading: 'Marks', body: 'Ten-ten and maru; small tsu doubles consonant.' },
  ], ['10 dakuten conversions'], 'Read やま・がっこう・ざっし.', 30),
  mod('japanese_hira', 4, 'Particles は・が・を', 'Basic sentence glue.', [
    { heading: 'Usage', body: 'は topic (wa), が subject, を object marker. SOV word order.' },
  ], ['Build 5 SOV sentences about food'], 'Translate 3 English lines to JP word order.', 30, 'intermediate'),
  mod('japanese_hira', 5, 'Mini dialogue', 'Introduce yourself 自己紹介.', [
    { heading: 'Pattern', body: 'わたしは＿＿です。＿＿から来ました。よろしくお願いします。' },
  ], ['Memorize 4-line intro', 'Record audio'], 'Deliver intro without notes.', 35, 'beginner', 140),

  // Python ×5 - modules 1-2 detailed, 3-5 shorter
  mod('python_scripts', 1, 'Python environment', 'Run scripts locally; REPL vs file.', [
    { heading: 'Setup', body: 'Install Python 3.11+. Use `python -i` or VS Code. `print()`, comments, indentation blocks.' },
  ], ['Hello world file', 'Change 3 variables types int/str/float'], 'Explain indentation error example.', 30),
  mod('python_scripts', 2, 'Loops & lists', 'for/while over collections.', [
    { heading: 'Patterns', body: 'for x in items: … range(n) … list append … enumerate for index.' },
  ], ['Sum list of numbers', 'Filter even nums', 'FizzBuzz 1–30'], 'Write loop without looking at notes.', 30),
  mod('python_scripts', 3, 'Functions', 'def, return, default args.', [
    { heading: 'Design', body: 'One job per function; docstring one line; type hints optional.' },
  ], ['3 functions for string utils'], 'Refactor script into 2 functions.', 30, 'intermediate'),
  mod('python_scripts', 4, 'Files & CSV', 'open(), pathlib, read workout log.', [
    { heading: 'Safety', body: 'Use `with open(...)`. encoding utf-8. json module for structured logs.' },
  ], ['Parse CSV export from Hunter Rise JSON'], 'Save summary to txt.', 30),
  mod('python_scripts', 5, 'Capstone script', 'Automate one personal task.', [
    { heading: 'Idea bank', body: 'Rename downloads, daily reminder txt, parse bank CSV category totals.' },
  ], ['Ship 40-line script', 'README 3 lines'], 'Run script twice successfully.', 40, 'intermediate', 180),

  // More tracks: 2 modules each minimum for others
  mod('public_speak', 1, 'Breath & pace', '4-7-8 breath before speaking.', [
    { heading: 'Body', body: 'Feet planted, shoulders down, exhale before first word.' },
  ], ['3 min breath drill', 'Read news paragraph slow'], '60s talk without rushing.', 30),
  mod('public_speak', 2, 'Structure PREP', 'Point → Reason → Example → Point.', [
    { heading: 'Framework', body: 'One claim, one story, restate claim.' },
  ], ['PREP on hobby', 'Time 90s'], 'Deliver PREP on fitness goal.', 30, 'intermediate'),
  mod('public_speak', 3, 'Stage reps', 'Record & review filler words.', [
    { heading: 'Review', body: 'Count um/like; cut 50% next take.' },
  ], ['2 recordings', 'Peer or mirror'], '90s video with ≤3 fillers.', 35, 'intermediate', 150),

  mod('meditation', 1, 'Posture anchor', 'Sit alert 10 min.', [{ heading: 'Setup', body: 'Chair or cushion, spine tall, hands on thighs.' }], ['10 min timer'], 'Complete 10 min stillness.', 30),
  mod('meditation', 2, 'Breath counting', 'Count 1–10 on exhale, restart on drift.', [{ heading: 'Method', body: 'Return kindly; wandering is practice.' }], ['15 min session'], 'Report drift count estimate.', 30),
  mod('meditation', 3, 'Body scan', 'Head to toe 20 min.', [{ heading: 'Scan', body: '2 min per region; notice without fixing.' }], ['Body scan audio optional'], 'Finish full scan once.', 35, 'beginner', 130),

  mod('finance_in', 1, 'Budget 50/30/20', 'Map your buckets.', [{ heading: 'Rule', body: 'Needs/wants/savings — adapt to India COL.' }], ['Spreadsheet 3 columns'], 'Name your 3 largest needs.', 30),
  mod('finance_in', 2, 'Emergency fund', '3–6 months target.', [{ heading: 'Why', body: 'Liquid FD/liquid fund; automate SIP after base.' }], ['Set target number'], 'Calculate months covered today.', 30),
  mod('finance_in', 3, 'SIP basics', 'Index mindset.', [{ heading: 'Terms', body: 'NAV, expense ratio, ELSS lock-in if tax saving.' }], ['Paper trade 1 fund research'], 'Explain SIP in own words.', 30, 'intermediate'),
  mod('finance_in', 4, 'Tax sanity', 'Old vs new regime snapshot.', [{ heading: 'Action', body: 'Consult CA for filing; know 80C cap idea.' }], ['List deductibles you use'], '3 tax questions for CA.', 35, 'intermediate', 140),

  mod('guitar_chords', 1, 'Posture & tuning', 'EADGBE standard.', [{ heading: 'Tune', body: 'Snark clip-on; down-up strum steady.' }], ['Tune guitar', 'Down strum 2 min'], 'Tune without app once.', 30),
  mod('guitar_chords', 2, 'C & G', 'First changes.', [{ heading: 'Shapes', body: 'Finger arches; buzz = adjust.' }], ['C→G 20 reps slow'], 'Clean C chord 4 beats.', 30),
  mod('guitar_chords', 3, 'D & Em', 'Add Em-D-C-G loop.', [{ heading: 'Progression', body: 'Em–C–G–D common pop.' }], ['Loop 5 min'], 'Play loop 8 bars.', 30),
  mod('guitar_chords', 4, 'Strum patterns', 'Down-down-up-up-down-up.', [{ heading: 'Feel', body: 'Mute lightly on ghost strums.' }], ['Pattern with loop'], 'Pattern at 70 BPM.', 35, 'beginner', 130),

  mod('kotlin_mobile', 1, 'Syntax crash', 'val/var, fun, null safety.', [{ heading: 'Null', body: '? and !! avoid; prefer ?.let' }], ['5 tiny functions in Kotlin Playground'], 'Explain ? vs !!', 30, 'intermediate'),
  mod('kotlin_mobile', 2, 'Data classes', 'Model a workout set.', [{ heading: 'Model', body: 'data class Set(reps:Int, kg:Double?)' }], ['Create list of sets'], 'Serialize to string.', 30, 'intermediate'),
  mod('kotlin_mobile', 3, 'Compose peek', 'Text Button Column.', [{ heading: 'UI', body: 'Declarative @Composable basics.' }], ['Counter app tutorial sketch'], 'Describe recomposition.', 35, 'intermediate'),
  mod('kotlin_mobile', 4, 'Idea pitch', 'One-screen hunter widget.', [{ heading: 'Scope', body: 'Read-only SQLite export later.' }], ['Wireframe on paper'], '3 acceptance criteria.', 30, 'advanced', 160),

  mod('nutrition_labels', 1, 'Macro map', 'Protein/carbs/fat per 100g.', [{ heading: 'Read', body: 'Serving size tricks — multiply carefully.' }], ['Compare 3 pantry items'], 'Pick highest protein snack.', 25),
  mod('nutrition_labels', 2, 'Protein target', '1.6 g/kg training days.', [{ heading: 'Math', body: 'Spread 25–40 g across meals.' }], ['Calculate your target'], 'Plan tomorrows protein.', 25),
  mod('nutrition_labels', 3, 'Training meals', 'Pre/post simple rules.', [{ heading: 'Timing', body: 'Carbs around hard sessions; protein within 2h.' }], ['Log tomorrows meals in Hunter'], 'One-page meal template.', 30),
];

export function modulesForTrack(trackId: string): SkillModule[] {
  return SKILL_MODULES.filter((m) => m.trackId === trackId).sort((a, b) => a.order - b.order);
}

export function getModule(id: string): SkillModule | undefined {
  return SKILL_MODULES.find((m) => m.id === id);
}

export function getTrack(id: string): SkillTrack | undefined {
  return SKILL_TRACKS.find((t) => t.id === id);
}