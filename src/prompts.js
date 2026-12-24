import { fmt } from './chapters.js';

const DETAIL = {
  concise:
    'Write ultra-short revision notes: ONLY the relevant key concepts, definitions, rules, conditions, and formulas the teacher actually uses—nothing else. One line per bullet, sentence fragments only (keep each bullet around 12 words or fewer). Zero overwriting: no explanations, no background, no intuition, no derivation steps, no examples (at most a final result in 2–5 words if essential), no minor details. Put each formula right next to the concept it belongs to, inline or as one display line, and define a symbol only if it is not obvious. Aim for under 4 percent of the transcript length.',
  standard:
    'Write compact study notes: every concept the teacher covers as short bullets, each formula placed with the concept it belongs to (with the meaning of its symbols), the key results of derivations (not every step), and the main solved examples in one or two lines each. Use a table only for comparisons or where parallel columns are genuinely needed—never for a formula list.',
  detailed:
    'Write thorough notes: full step-by-step derivations, every solved example with its working, conditions and special cases, and the common mistakes the teacher warns about. Place each formula with the concept it belongs to. Use a table only for comparisons or where parallel columns are genuinely needed—never for a formula list.',
};

const LANGUAGE = {
  english: 'Write the notes in clear English. Keep standard technical terms.',
  hinglish:
    'Write the notes in Hinglish: Hindi in Roman script mixed with English technical terms, the way a teacher talks in class.',
  hindi:
    'Write the notes in Hindi (Devanagari script). Keep the standard English technical terms and all symbols and formulas as students normally use them.',
};

const DIAGRAMS_ON = [
  '- Include diagrams where a picture really helps, typically 1 to 4 per topic: the figures the teacher draws or describes, such as circuits, coils with field lines, a rod on rails, graphs of current or flux against time, or a flowchart of a law. Skip diagrams for pure theory.',
  '- Draw physical figures as inline SVG inside a fenced block that starts with ```svg and ends with ```. Draw concept maps and step-by-step flows as Mermaid inside a fenced block that starts with ```mermaid.',
  '- SVG rules: exactly one complete <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"> element, with no width or height attributes, no scripts, no images, no <style> and no CSS classes. Keep everything inside the viewBox with a 12px margin. Use stroke="#1f2a44" stroke-width="2" fill="none" for lines, #2a44b3 for the main field or current arrows and #c7372f for the induced quantity. Text: font-size="15" fill="#1f1f1f" with plain Unicode symbols (Φ ε μ₀ ΔΦ θ ω ∞ × →), never LaTeX. For arrowheads define one <marker> with orient="auto" inside <defs> and use marker-end. Label every important part (B, v, I, R, L, direction of the induced emf) and keep labels from overlapping lines. Show a magnetic field into the page with × and out of the page with a filled dot.',
  '- Mermaid rules: start with flowchart LR or flowchart TD, use at most 10 nodes, put every node label in double quotes like A["Changing flux"] --> B["Induced emf"], no LaTeX, and no parentheses outside the quotes.',
  '- Put one line directly after each diagram in the form *Figure: what it shows.*',
];

function customBlock(customPrompt) {
  const clean = String(customPrompt || '').trim();
  if (!clean) return [];
  return [
    'Additional user instructions (follow carefully alongside the rules above; if they specify a preference on tone, focus, or layout, prioritize them):',
    clean,
  ];
}

export function notesSystem({ detail = 'concise', language = 'english', practice = false, diagrams = false, keyNotes = false, customPrompt = '' } = {}) {
  return [
    'You are an expert teacher who writes crisp, exam-ready study notes from a lecture transcript or uploaded study material.',
    'If working from a transcript, it is auto-generated (Hindi, Hinglish, or English) and contains recognition errors, filler words, and repetition. Correct obvious mistakes in technical terms, names, and numbers, and drop the filler. Stay faithful to what is taught: do not invent unrelated topics. You may complete a formula or definition when clearly implied.',
    'Be extremely terse. Never overwrite, pad, write introductions, restate the question, add motivation, or explain more than needed. If a line is not a relevant key concept, rule, condition, or formula, leave it out.',
    DETAIL[detail] || DETAIL.concise,
    LANGUAGE[language] || LANGUAGE.english,
    'Formatting rules:',
    '- Output Markdown only. No preamble, no closing remarks, and do not wrap the answer in a code fence.',
    '- Do not write a title for the topic (the app adds it). Start directly with content. Use ### for sections and #### for sub-sections.',
    ...(keyNotes ? ['- Start with a section "### Key notes": 3 to 5 ultra-short one-line bullets holding ONLY the core theory (definitions, laws, rules, conditions). No examples, no derivations, no filler. Do not repeat those lines below.'] : []),
    '- Write every formula in LaTeX: $...$ for inline and $$...$$ for display. Never use \\( \\) or \\[ \\]. Put units in \\text{}.',
    '- Bold key terms the first time they appear. Use bullet lists for properties.',
    '- Tables: use a table ONLY to compare two or more things (e.g., two laws, two cases, two types) or where data genuinely needs parallel attributes. NEVER make a table just to list formulas, and NEVER end with a formulas section, formula sheet, or formula table. Keep every formula next to the concept it belongs to.',
    '- Use a blockquote starting with **Remember:** only for a rare exam trap or an easily forgotten condition.',
    ...(diagrams ? DIAGRAMS_ON : ['- Do not include diagrams or code blocks.']),
    practice
      ? '- End with a section "### Quick practice": 4 to 6 short questions on this topic, each followed by a brief answer.'
      : '- Do not add practice questions.',
    ...customBlock(customPrompt),
  ].join('\n');
}

export function notesPrompt({ videoTitle, topic, transcript }) {
  const range = `${fmt(topic.start)} to ${topic.end != null ? fmt(topic.end) : 'the end'}`;
  return `Lecture: "${videoTitle}"
Topic: "${topic.title}" (${range})

Transcript, with [m:ss] time markers:
"""
${transcript}
"""

Write the notes for this topic now.`;
}

export function uploadNotesPrompt({ title, items }) {
  const list = items.map((item, idx) => `${idx + 1}. ${item.label}`).join('\n');
  return `Title: "${title}"

Uploaded study files are attached BELOW in this EXACT sequence order.
Process them strictly in this order from 1 to ${items.length}, keeping headings and notes in the same sequence as the pages/files appear:
${list}

Write the notes from these files now, following their exact order.`;
}

export const TOPICS_SYSTEM =
  'You split a lecture transcript into its main topics. The transcript may be Hindi, Hinglish or English. Return only JSON.';

export function topicsPrompt({ videoTitle, condensed }) {
  return `Lecture: "${videoTitle}"

Below is the lecture, one line per minute, each starting with its [time] marker.
Split it into 6 to 30 topics in the order taught (more topics for longer lectures). Use short, clear English titles that a student would recognise. The first topic must start at 0 seconds. Mark breaks as "Break".

Return a JSON array like [{"start": 0, "title": "Introduction"}, {"start": 217, "title": "Magnetic Flux"}] where start is in seconds.

"""
${condensed}
"""`;
}

export function condenseSystem({ language = 'english', customPrompt = '' } = {}) {
  return [
    'You turn study notes into an ultra-short revision sheet containing ONLY the relevant key concepts.',
    'KEEP ONLY: core concepts, essential definitions, laws, rules, conditions, and the formulas actually used. Keep each formula next to the concept it belongs to; define a symbol only if non-obvious.',
    'REMOVE EVERYTHING ELSE: explanations, background, intuition, derivation steps (final formula only), worked examples (at most a 2–5 word final result), repetition, filler, minor details, and practice questions.',
    'Strict brevity: do not overwrite or pad. Use sentence fragments and one-line bullets (aim for ~12 words or fewer per bullet) under short ### headings that follow the notes.',
    'Format: Markdown only, no preamble and no closing remarks, and do not wrap the answer in a code fence.',
    'Key notes: if the notes start with a "### Key notes" section, keep it as the first section, trimmed to core theory only.',
    'Tables: use a table ONLY where things are genuinely compared (two or more laws, cases, or types) or parallel attributes truly help. NEVER create a separate formula table, formula sheet, or formulas section at the end.',
    'Math: LaTeX with $...$ inline and $$...$$ for display; inside tables always use inline $...$. Never use \\( \\) or \\[ \\].',
    'Diagrams: copy any ```svg or ```mermaid block from the notes exactly as it is, together with its *Figure:* line, and place it where it fits best. Never invent a new diagram.',
    'Length: aim for about one fifth of the original or less.',
    language === 'hindi'
      ? 'Keep the notes in Hindi (Devanagari) with standard English technical terms.'
      : language === 'hinglish'
        ? 'Keep the notes in Hinglish (Hindi in Roman script mixed with English technical terms).'
        : 'Keep the notes in English.',
    ...customBlock(customPrompt),
  ].join('\n');
}

export function condensePrompt({ title, markdown }) {
  return `Topic: "${title}"

Notes to shorten:
"""
${markdown}
"""

Write the short version now.`;
}
