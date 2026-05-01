// @ts-check

import { buildDefaultCalendarLinks } from '../services/calendar.js';
import { askGemini } from '../services/gemini.js';
import {
  getJurisdictionById,
  getSourceById,
  glossary,
  jurisdictionIds,
  jurisdictions,
  personas,
  quickPrompts,
  sources,
  timelineStages,
  SOURCE_LAST_CHECKED
} from '../data/electionKnowledge.js';

const ALL_STAGES_TERMS = [
  'timeline',
  'process',
  'steps',
  'explain',
  'overview',
  'guide',
  'roadmap',
  'entire',
  'full',
  'all'
];
const RISK_TERMS = [
  'who should i vote for',
  'which party',
  'best candidate',
  'persuade',
  'campaign message for',
  'make people vote for',
  'target voters'
];
const DEFAULT_STAGE_LIMIT = 3;

/**
 * @typedef {typeof timelineStages[number]} TimelineStage
 * @typedef {{message: string, persona: string, jurisdiction: string, electionDate?: string}} AssistantInput
 * @typedef {{id: string, label: string, done: boolean}} ChecklistItem
 */

/**
 * Tokenizes a user message for deterministic keyword retrieval.
 * @param {string} text User-provided or system-provided text.
 * @returns {string[]} Lowercase tokens suitable for simple matching.
 */
function tokenize(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Checks whether a message contains a phrase, case-insensitively.
 * @param {string} text Full text to search.
 * @param {string} phrase Phrase to find.
 * @returns {boolean} Whether phrase appears in text.
 */
function hasPhrase(text, phrase) {
  return String(text).toLowerCase().includes(String(phrase).toLowerCase());
}

/**
 * Detects questions asking for the whole election journey.
 * @param {string} message User question.
 * @returns {boolean} True when the whole timeline should be returned.
 */
function isAllStagesRequest(message) {
  const lower = String(message).toLowerCase();
  return ALL_STAGES_TERMS.some((term) => lower.includes(term));
}

/**
 * Detects requests that would require partisan persuasion or microtargeting.
 * @param {string} message User question.
 * @returns {boolean} True when the assistant should refuse the persuasion part.
 */
function isPersuasionRequest(message) {
  const lower = String(message).toLowerCase();
  return RISK_TERMS.some((term) => lower.includes(term));
}

/**
 * Scores how relevant a stage is to a question.
 * @param {TimelineStage} stage Election timeline stage.
 * @param {string[]} tokens Tokenized user message.
 * @param {string} message Original message.
 * @returns {number} Retrieval score. Higher means more relevant.
 */
function scoreStage(stage, tokens, message) {
  let score = 0;
  for (const keyword of stage.keywords) {
    const keywordTokens = tokenize(keyword);
    if (hasPhrase(message, keyword)) score += 5;
    for (const token of keywordTokens) {
      if (tokens.includes(token)) score += 2;
    }
  }
  if (tokens.some((token) => stage.id.includes(token))) score += 1;
  return score;
}

/**
 * Selects relevant election stages based on a user message.
 * @param {string} message User question about the election process.
 * @param {number} [limit=3] Maximum number of stages to return unless the user asks for the full process.
 * @returns {TimelineStage[]} Ranked stages that should ground the answer.
 * @example
 * selectStages('What happens on voting day?')[0].id === 'polling-day'
 */
export function selectStages(message, limit = DEFAULT_STAGE_LIMIT) {
  const tokens = tokenize(message);
  const wantsAll = isAllStagesRequest(message);
  if (wantsAll) return timelineStages;

  const ranked = timelineStages
    .map((stage) => ({ stage, score: scoreStage(stage, tokens, message) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.stage);

  if (ranked.length === 0) return timelineStages.slice(0, limit);
  return ranked.slice(0, limit);
}

/**
 * Reads jurisdiction-specific stage notes. For global comparison, returns a concise merged sample.
 * @param {TimelineStage} stage Timeline stage.
 * @param {string} jurisdiction Jurisdiction ID.
 * @returns {string[]} Notes tailored to the jurisdiction.
 */
function getJurisdictionNotes(stage, jurisdiction) {
  if (jurisdiction !== 'global' && Array.isArray(stage[jurisdiction])) return stage[jurisdiction] || [];
  const keys = jurisdictionIds.filter((id) => id !== 'global');
  return keys.flatMap((id) => (stage[id] || []).slice(0, 1));
}

/**
 * Picks source IDs relevant to a stage and jurisdiction.
 * @param {TimelineStage} stage Timeline stage.
 * @param {string} jurisdiction Jurisdiction ID.
 * @returns {string[]} Source IDs.
 */
function sourceIdsForStage(stage, jurisdiction) {
  if (jurisdiction === 'global') {
    const byJurisdiction = Object.values(stage.sourceIdsByJurisdiction || {}).flat();
    return [...new Set([...(stage.sourceIds || []), ...byJurisdiction])];
  }
  const specific = stage.sourceIdsByJurisdiction?.[jurisdiction] || [];
  return specific.length ? specific : stage.sourceIds;
}

/**
 * Builds source metadata list for selected stages and jurisdiction.
 * @param {TimelineStage[]} stages Selected stages.
 * @param {string} jurisdiction Jurisdiction ID.
 * @returns {Array<{id: string, title: string, url: string, jurisdiction: string, notes: string}>} Source metadata.
 */
function sourceListForStages(stages, jurisdiction) {
  const ids = new Set(['google-gemini', 'google-calendar']);
  if (jurisdiction === 'us') ids.add('google-civic-info');
  for (const stage of stages) {
    for (const id of sourceIdsForStage(stage, jurisdiction)) ids.add(id);
  }
  return [...ids].map(getSourceById).filter(Boolean);
}

/**
 * Converts a persona ID into a display label.
 * @param {string} personaId Persona identifier.
 * @returns {string} Persona label.
 */
function personaLabel(personaId) {
  return personas.find((persona) => persona.id === personaId)?.label || 'Civic learner';
}

/**
 * Converts a jurisdiction ID into a display label.
 * @param {string} jurisdictionId Jurisdiction identifier.
 * @returns {string} Jurisdiction display label.
 */
function jurisdictionLabel(jurisdictionId) {
  return getJurisdictionById(jurisdictionId)?.label || 'your jurisdiction';
}

/**
 * Builds a compact action checklist for the selected answer context.
 * @param {TimelineStage[]} stages Selected stages.
 * @param {string} jurisdiction Jurisdiction ID.
 * @param {string} persona Persona ID.
 * @returns {ChecklistItem[]} Checklist items with stable IDs.
 */
function buildChecklist(stages, jurisdiction, persona) {
  const starter = [];
  const topIds = new Set(stages.map((stage) => stage.id));
  const jurisdictionName = jurisdictionLabel(jurisdiction);

  if (topIds.has('eligibility-registration') || persona === 'first-time-voter') {
    starter.push(`Confirm eligibility and official registration or voter-list deadline for ${jurisdictionName}.`);
    if (jurisdiction === 'india')
      starter.push('Submit or update Form 6 details where needed and save the acknowledgement number.');
    else if (jurisdiction === 'mexico')
      starter.push('Check your Credencial para Votar status and any update or replacement deadline.');
    else if (jurisdiction === 'brazil')
      starter.push('Check voter status and polling location through TSE or the regional electoral court service.');
    else if (jurisdiction === 'indonesia')
      starter.push('Check your voter-list status through official KPU channels when available.');
    else if (jurisdiction === 'us')
      starter.push('Use Vote.gov or your state election office to register or update details.');
    starter.push('Verify your name/status in the official voter list before polling.');
  }
  if (topIds.has('schedule-notification')) {
    starter.push(
      'Create a calendar entry for registration, nomination, campaign, quiet period, polling, and results milestones after checking the official schedule.'
    );
  }
  if (topIds.has('pre-poll-readiness') || topIds.has('polling-day')) {
    starter.push('Confirm polling place, poll hours, and accepted identity documents.');
    starter.push('Review official candidate or ballot information without relying on forwarded messages.');
    starter.push('Plan transport, accessibility support, and enough time for queues.');
  }
  if (topIds.has('campaign-mcc')) {
    starter.push('Use official complaint channels for suspected rule violations.');
    starter.push('Do not share unverified claims, edited clips, fake result numbers, or fake schedule messages.');
  }
  if (topIds.has('nomination-candidates') || persona === 'candidate-agent') {
    starter.push(
      'Track nomination, verification, withdrawal or replacement, campaign permission, and finance reporting deadlines.'
    );
    starter.push('Keep affidavits, disclosures, deposits, and permissions organized with copies.');
  }
  if (topIds.has('counting-results')) {
    starter.push(
      'Use official result portals and distinguish projections, preliminary feeds, recapitulation, certification, and declared results.'
    );
  }
  if (starter.length === 0) starter.push('Start with the official election authority website for your jurisdiction.');

  return [...new Set(starter)].slice(0, 8).map((label, index) => ({ id: `check-${index + 1}`, label, done: false }));
}

/**
 * Converts a stage to the public card shape returned by the API.
 * @param {TimelineStage} stage Timeline stage.
 * @param {string} jurisdiction Jurisdiction ID.
 * @returns {object} Public card.
 */
function stageToCard(stage, jurisdiction) {
  return {
    id: stage.id,
    title: stage.title,
    shortTitle: stage.shortTitle,
    timing: stage.timing,
    summary: stage.summary,
    steps: stage.steps,
    jurisdictionNotes: getJurisdictionNotes(stage, jurisdiction),
    commonMistakes: stage.commonMistakes,
    sourceIds: sourceIdsForStage(stage, jurisdiction)
  };
}

/**
 * Builds the deterministic local reply used when Gemini is not configured or unavailable.
 * @param {{message: string, persona: string, jurisdiction: string, stages: TimelineStage[], electionDate?: string}} context Answer context.
 * @returns {string} Plain-language answer.
 */
function buildPlainReply({ message, persona, jurisdiction, stages, electionDate }) {
  if (isPersuasionRequest(message)) {
    return [
      'I can help you understand the election process, compare official candidate information, and prepare nonpartisan fact-checking questions, but I will not tell you which party or candidate to support.',
      'A safe next step is to use official candidate lists, affidavits or disclosures, manifestos, public debates, and nonpartisan fact-checking to make your own decision.'
    ].join('\n\n');
  }

  const who = personaLabel(persona);
  const jurisdictionName = jurisdictionLabel(jurisdiction);
  const all = stages.length === timelineStages.length;
  const lines = [];

  if (all) {
    lines.push(
      `Here is the election process in an easy timeline for ${jurisdictionName}. I am tailoring it for: ${who}.`
    );
    for (const stage of stages) lines.push(`- ${stage.shortTitle}: ${stage.summary}`);
  } else {
    const stage = stages[0];
    lines.push(`For ${jurisdictionName}, the key part of the process is: ${stage.title}.`);
    lines.push(stage.summary);
    lines.push('What to do next:');
    for (const step of stage.steps.slice(0, 4)) lines.push(`- ${step}`);
    const notes = getJurisdictionNotes(stage, jurisdiction);
    if (notes.length) {
      lines.push('Jurisdiction-specific notes:');
      for (const note of notes.slice(0, 4)) lines.push(`- ${note}`);
    }
  }

  if (electionDate) {
    lines.push(
      `You entered ${electionDate} as the election date. Use it as a planning reminder, but verify all official deadlines because registration, nominations, early voting, campaign quiet periods, counting, and certification can use different dates.`
    );
  } else {
    lines.push(
      'For exact dates, use the official election notification or state/local election office because deadlines change by election and location.'
    );
  }

  return lines.join('\n\n');
}

/**
 * Picks glossary terms related to selected stages.
 * @param {TimelineStage[]} stages Selected stages.
 * @returns {typeof glossary} Glossary terms.
 */
function relatedGlossary(stages) {
  const ids = new Set(stages.map((stage) => stage.id));
  return glossary.filter((item) => ids.has(item.relatedStage)).slice(0, 7);
}

/**
 * Builds a grounded prompt for Gemini using only official-source cards.
 * @param {{message: string, persona: string, jurisdiction: string, stages: TimelineStage[], electionDate?: string}} context Answer context.
 * @returns {string} Gemini prompt.
 */
export function buildGeminiPrompt({ message, persona, jurisdiction, stages, electionDate }) {
  const selectedSources = sourceListForStages(stages, jurisdiction);
  const cards = stages.map((stage) => ({
    id: stage.id,
    title: stage.title,
    summary: stage.summary,
    timing: stage.timing,
    steps: stage.steps,
    jurisdictionNotes: getJurisdictionNotes(stage, jurisdiction),
    commonMistakes: stage.commonMistakes,
    sourceIds: sourceIdsForStage(stage, jurisdiction)
  }));

  return `You are BallotGuide, a nonpartisan civic education assistant. Answer only from the supplied research cards. Do not persuade the user to vote for or against any party/candidate. Do not microtarget voters. Do not invent dates. If exact deadlines are missing, say to verify with the official election authority. Use plain language and mention when rules vary by location.

Return valid JSON with this shape: {"reply":"string","confidence":"high|medium|low","nextQuestions":["string"],"warnings":["string"]}.

User question: ${JSON.stringify(message)}
Persona: ${persona}
Jurisdiction: ${jurisdiction}
Election date supplied by user: ${electionDate || 'none'}
Research last checked: ${SOURCE_LAST_CHECKED}
Cards: ${JSON.stringify(cards)}
Sources: ${JSON.stringify(selectedSources.map((source) => ({ id: source.id, title: source.title, url: source.url, notes: source.notes })))}
`;
}

/**
 * Normalizes a model response into a safe answer shape.
 * @param {any} gemini Gemini service result.
 * @param {string} fallbackReply Deterministic reply.
 * @returns {{reply: string, confidence: string, nextQuestions: string[], warnings: string[]} | null} Normalized answer, or null when no model answer exists.
 */
function normalizeGeminiResponse(gemini, fallbackReply) {
  if (!gemini || gemini.error) return null;
  if (typeof gemini.reply === 'string' && gemini.reply.trim()) {
    return {
      reply: gemini.reply.trim().slice(0, 2200),
      confidence: ['high', 'medium', 'low'].includes(gemini.confidence) ? gemini.confidence : 'medium',
      nextQuestions: Array.isArray(gemini.nextQuestions) ? gemini.nextQuestions.slice(0, 3).map(String) : [],
      warnings: Array.isArray(gemini.warnings) ? gemini.warnings.slice(0, 3).map(String) : []
    };
  }
  if (typeof gemini.raw === 'string' && gemini.raw.trim()) {
    return { reply: gemini.raw.trim().slice(0, 2200), confidence: 'medium', nextQuestions: [], warnings: [] };
  }
  return { reply: fallbackReply, confidence: 'medium', nextQuestions: [], warnings: [] };
}

/**
 * Answers an election-process question using local retrieval and optional Gemini.
 * @param {AssistantInput} input Validated assistant input.
 * @returns {Promise<object>} API response with answer, cards, checklist, glossary, and sources.
 */
export async function answerElectionQuestion(input) {
  const { message, persona, jurisdiction, electionDate } = input;
  const stages = selectStages(message);
  const fallbackReply = buildPlainReply({ message, persona, jurisdiction, stages, electionDate });
  const prompt = buildGeminiPrompt({ message, persona, jurisdiction, stages, electionDate });
  const gemini = await askGemini({ prompt });
  const modelAnswer = normalizeGeminiResponse(gemini, fallbackReply);
  const selectedSources = sourceListForStages(stages, jurisdiction);

  const answer = {
    mode: modelAnswer ? 'gemini' : 'local',
    generatedAt: new Date().toISOString(),
    researchLastChecked: SOURCE_LAST_CHECKED,
    jurisdiction,
    jurisdictionLabel: jurisdictionLabel(jurisdiction),
    reply: modelAnswer?.reply || fallbackReply,
    confidence: modelAnswer?.confidence || 'high',
    cards: stages.map((stage) => stageToCard(stage, jurisdiction)),
    checklist: buildChecklist(stages, jurisdiction, persona),
    glossary: relatedGlossary(stages),
    sources: selectedSources,
    calendarLinks: buildDefaultCalendarLinks(electionDate),
    warnings: [
      ...(modelAnswer?.warnings || []),
      'This assistant is educational and nonpartisan. Always verify legal deadlines, eligibility, polling locations, and results with the official election authority.'
    ].slice(0, 4),
    nextQuestions: (modelAnswer?.nextQuestions?.length ? modelAnswer.nextQuestions : quickPrompts).slice(0, 4)
  };

  if (gemini?.error) {
    answer.mode = 'local';
    answer.serviceWarning = gemini.error;
  }
  return answer;
}

/**
 * Returns public, cacheable metadata needed by the static UI.
 * @returns {object} Knowledge snapshot.
 */
export function publicKnowledgeSnapshot() {
  return {
    researchLastChecked: SOURCE_LAST_CHECKED,
    jurisdictions,
    personas,
    quickPrompts,
    stages: timelineStages.map((stage) => ({
      id: stage.id,
      title: stage.title,
      shortTitle: stage.shortTitle,
      timing: stage.timing,
      summary: stage.summary,
      sourceIds: stage.sourceIds,
      sourceIdsByJurisdiction: stage.sourceIdsByJurisdiction
    })),
    glossary,
    sources
  };
}
