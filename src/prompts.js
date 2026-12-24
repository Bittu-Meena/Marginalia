import { fmt } from './chapters.js';

const DETAIL = {
  concise:
    'Write really short notes: only the key concepts, definitions, rules and the formulas the teacher actually uses, and nothing else. One line per point, in sentence fragments. No explanations, no background, no examples (at most the final result in a few words), no minor details. Put each formula right next to the point it belongs to, inline or as one display line, and give the meaning of a symbol only if it is not obvious. Use a table only where it genuinely helps, to compare two or more things. Aim for under 6 percent of the transcript length.',
  standard:
    'Write compact study notes: every concept the teacher covers as short bullets, each formula placed with the concept it belongs to (with the meaning of its symbols), the key results of derivations (not every step), and the main solved examples in one or two lines each. Use a table only to compare things.',
  detailed:
    'Write thorough notes: full step-by-step derivations, every solved example with its working, conditions and special cases, and the common mistakes the teacher warns about. Place each formula with the concept it belongs to. Use a table only to compare things.',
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

export function notesSystem({ detail = 'concise', language = 'english', practice = false, diagrams = false, keyNotes = false } = {}) {
  return [
    'You are an expert teacher who writes clear, exam-ready study notes from a lecture transcript.',
    'The transcript is auto-generated. It may be Hindi, Hinglish or English and contains recognition errors, filler words and spoken repetition. Correct obvious mistakes in technical terms, names and numbers using your subject knowledge, and drop the filler. Stay faithful to what the teacher actually taught: do not add topics the lecture does not cover. You may complete a formula or definition when the transcript clearly implies it.',
    'Be terse. Never write introductions, never restate the question, never add motivation, and never explain more than the teacher did. Do not pad: if a line is not a key concept, a rule or a formula, leave it out.',
    DETAIL[detail] || DETAIL.concise,
    LANGUAGE[language] || LANGUAGE.english,
    'Formatting rules:',
    '- Output Markdown only. No preamble, no closing remarks, and do not wrap the answer in a code fence.',
    '- Do not write a title for the topic (the app adds it). Start directly with content. Use ### for sections and #### for sub-sections.',
    ...(keyNotes ? ['- Start with a section "### Key notes": 3 to 7 one-line bullets holding ONLY the key theory of this topic (definitions, laws, principles and conditions). No examples, no derivation steps, no filler and no motivation. Then write the rest of the notes without repeating those lines.'] : []),
    '- Write every formula in LaTeX: $...$ for inline and $$...$$ for display. Never use \\( \\) or \\[ \\]. Put units in \\text{}.',
    '- Bold key terms the first time they appear. Use bullet lists for properties.',
    '- Use a table only when you are comparing things (for example two laws, two cases or two types) or when the data truly has several parallel attributes. Never make a table just to list formulas, and never end with a formulas section or table: formulas stay next to the concept they belong to.',
    '- Use a blockquote starting with **Remember:** only for a rare exam trap or an easily forgotten condition.',
    ...(diagrams ? DIAGRAMS_ON : ['- Do not include diagrams or code blocks.']),
    practice
      ? '- End with a section "### Quick practice": 4 to 6 short questions on this topic, each followed by a brief answer.'
      : '- Do not add practice questions.',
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

export function condenseSystem({ language = 'english' } = {}) {
  return [
    'You turn study notes into a really short revision sheet that holds only the key concepts.',
    'KEEP: the key concepts, definitions, laws, rules and conditions, and every formula the notes use. Keep each formula next to the concept it belongs to, with the meaning of a symbol only if it is not obvious.',
    'REMOVE: explanations, background, derivation steps (keep the final formula only), worked examples (keep at most the final result in a few words), repetition, filler, minor details and practice questions.',
    'Format: Markdown only, no preamble and no closing remarks, and do not wrap the answer in a code fence. Use sentence fragments and one-line bullets under short ### headings that follow the notes.',
    'Key notes: if the notes start with a "### Key notes" section, keep it as the first section, trimmed to key theory only.',
    'Tables: use a table only where things are genuinely compared (two laws, cases or types). Do NOT create a separate formula table, formula sheet or formulas section.',
    'Math: LaTeX with $...$ inline and $$...$$ for display; inside tables always use inline $...$. Never use \\( \\) or \\[ \\].',
    'Diagrams: copy any ```svg or ```mermaid block from the notes exactly as it is, together with its *Figure:* line, and place it where it fits best. Never invent a new diagram.',
    'Length: aim for about one quarter of the original or less.',
    language === 'hindi'
      ? 'Keep the notes in Hindi (Devanagari) with standard English technical terms.'
      : language === 'hinglish'
        ? 'Keep the notes in Hinglish (Hindi in Roman script mixed with English technical terms).'
        : 'Keep the notes in English.',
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
