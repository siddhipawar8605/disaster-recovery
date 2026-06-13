import OpenAI from 'openai';

const hasKey = !!process.env.OPENAI_API_KEY;
const client = hasKey ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

/**
 * Analyze a disaster report and return:
 *   { severity, resources[], recommendation }
 *
 * Uses the OpenAI API when OPENAI_API_KEY is set; otherwise falls back to a
 * deterministic keyword heuristic so the app works out-of-the-box in dev.
 */
export async function analyzeDisaster({ title, description, location }) {
  if (client) {
    try {
      return await analyzeWithOpenAI({ title, description, location });
    } catch (err) {
      console.warn('OpenAI analysis failed, using heuristic:', err.message);
    }
  }
  return heuristicAnalysis(`${title} ${description}`);
}

async function analyzeWithOpenAI({ title, description, location }) {
  const completion = await client.chat.completions.create({
    model: MODEL,
    temperature: 0.2,
    response_format: { type: 'json_object' },
    messages: [
      {
        role: 'system',
        content:
          'You are an emergency-response triage assistant. Given a disaster ' +
          'report, respond ONLY with JSON of the form ' +
          '{"severity":"Low|Medium|High|Critical","resources":["..."],' +
          '"recommendation":"a concise 1-2 sentence action plan"}.',
      },
      {
        role: 'user',
        content: `Title: ${title}\nLocation: ${location || 'unknown'}\nDescription: ${description}`,
      },
    ],
  });

  const data = JSON.parse(completion.choices[0].message.content);
  return {
    severity: ['Low', 'Medium', 'High', 'Critical'].includes(data.severity)
      ? data.severity
      : 'Medium',
    resources: Array.isArray(data.resources) ? data.resources.slice(0, 8) : [],
    recommendation: data.recommendation || '',
  };
}

// ── Local fallback ────────────────────────────────────────────
const SIGNALS = {
  Critical: ['explosion', 'collapse', 'trapped', 'fire spreading', 'mass', 'fatalit', 'gas leak', 'tsunami'],
  High: ['flood', 'earthquake', 'wildfire', 'injured', 'bleeding', 'landslide', 'storm surge', 'evacuat'],
  Medium: ['power outage', 'road blocked', 'stranded', 'shortage', 'minor injury', 'leak'],
  Low: ['inquiry', 'information', 'small', 'request supplies'],
};

const RESOURCE_MAP = [
  { kw: ['fire', 'explosion', 'smoke'], items: ['Fire brigade', 'Burn first-aid kits', 'Oxygen tanks'] },
  { kw: ['flood', 'water', 'drown'], items: ['Rescue boats', 'Life jackets', 'Water pumps', 'Drinking water'] },
  { kw: ['earthquake', 'collapse', 'trapped', 'rubble'], items: ['Search & rescue team', 'Heavy machinery', 'Medical stretchers'] },
  { kw: ['injured', 'bleeding', 'medical', 'hurt'], items: ['Ambulance', 'Paramedics', 'First-aid kits'] },
  { kw: ['food', 'hunger', 'supplies', 'shelter'], items: ['Food packets', 'Blankets', 'Temporary shelter'] },
];

export function heuristicAnalysis(text) {
  const lower = text.toLowerCase();

  let severity = 'Low';
  for (const level of ['Critical', 'High', 'Medium', 'Low']) {
    if (SIGNALS[level].some((s) => lower.includes(s))) {
      severity = level;
      break;
    }
  }

  const resources = new Set(['Coordination team']);
  for (const { kw, items } of RESOURCE_MAP) {
    if (kw.some((k) => lower.includes(k))) items.forEach((i) => resources.add(i));
  }

  const recommendation =
    severity === 'Critical'
      ? 'Dispatch the nearest emergency units immediately and escalate to regional command.'
      : severity === 'High'
      ? 'Assign available volunteers now and prepare medical/rescue resources.'
      : 'Triage with a nearby volunteer and monitor for escalation.';

  return { severity, resources: [...resources].slice(0, 8), recommendation };
}
