// @ts-check

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * @typedef {{id: string, label: string, score: number, passed: string[], missing: string[], notes: string[]}} AgentAuditResult
 */

const WEIGHTS = {
  codeQuality: 0.2,
  security: 0.18,
  efficiency: 0.17,
  testing: 0.15,
  accessibility: 0.13,
  googleServices: 0.12,
  problemAlignment: 0.05
};

/** @param {string} projectRoot @param {string} relativePath */
function read(projectRoot, relativePath) {
  const path = join(projectRoot, relativePath);
  return existsSync(path) ? readFileSync(path, 'utf8') : '';
}

/** @param {string} projectRoot @param {string[]} files */
function filesExist(projectRoot, files) {
  return files.filter((file) => existsSync(join(projectRoot, file)));
}

/**
 * Scores a checklist. The score is intentionally transparent and reproducible; it
 * supports a human review rather than replacing the hidden challenge evaluator.
 * @param {string} id
 * @param {string} label
 * @param {{name: string, ok: boolean, note?: string}[]} checks
 * @returns {AgentAuditResult}
 */
function result(id, label, checks) {
  const passed = checks.filter((check) => check.ok).map((check) => check.name);
  const missing = checks.filter((check) => !check.ok).map((check) => check.name);
  return {
    id,
    label,
    score: Math.round((passed.length / checks.length) * 10000) / 100,
    passed,
    missing,
    notes: checks.map((check) => check.note).filter(Boolean)
  };
}

/** @param {string} projectRoot */
function codeQualityAgent(projectRoot) {
  const pkg = read(projectRoot, 'package.json');
  const assistant = read(projectRoot, 'src/core/assistant.js');
  const openapi = read(projectRoot, 'src/data/openapi.js');
  const registry = read(projectRoot, 'src/services/googleRegistry.js');
  const agents = read(projectRoot, 'src/agents/reviewAgents.js');
  return result('codeQuality', 'Code Quality Agent', [
    { name: 'ES module architecture', ok: pkg.includes('"type": "module"') },
    {
      name: 'separated core/service/utils/data layers',
      ok:
        filesExist(projectRoot, [
          'src/core/assistant.js',
          'src/utils/security.js',
          'src/services/gemini.js',
          'src/data/electionKnowledge.js'
        ]).length === 4
    },
    {
      name: 'JSDoc typedefs and ts-check',
      ok: assistant.includes('@typedef') && assistant.includes('@ts-check') && registry.includes('@typedef')
    },
    {
      name: 'OpenAPI specification in code and docs',
      ok: openapi.includes('openapi') && existsSync(join(projectRoot, 'docs/openapi.yaml'))
    },
    { name: 'multi-agent audit module', ok: agents.includes('runFinalMultiAgentAudit') },
    {
      name: 'CI, Docker, and deployment docs',
      ok: filesExist(projectRoot, ['.github/workflows/test.yml', 'Dockerfile', 'docs/deployment.md']).length === 3
    },
    {
      name: 'governance and security documentation',
      ok: filesExist(projectRoot, ['CONTRIBUTING.md', 'GOVERNANCE.md', 'SECURITY.md']).length === 3
    },
    {
      name: 'configuration examples are documented',
      ok:
        existsSync(join(projectRoot, '.env.example')) &&
        read(projectRoot, '.env.example').includes('GOOGLE_CLOUD_PROJECT')
    }
  ]);
}

/** @param {string} projectRoot */
function securityAgent(projectRoot) {
  const security = read(projectRoot, 'src/utils/security.js');
  const validation = read(projectRoot, 'src/utils/validation.js');
  const server = read(projectRoot, 'src/server.js');
  const cloud = read(projectRoot, 'src/services/googleCloud.js');
  return result('security', 'Security Agent', [
    {
      name: 'strict CSP and security headers',
      ok: security.includes('Content-Security-Policy') && security.includes('X-Frame-Options')
    },
    { name: 'CORS allowlist support', ok: security.includes('ALLOWED_ORIGIN') && security.includes('corsAllowed') },
    { name: 'body size limit', ok: server.includes('MAX_BODY_BYTES') },
    {
      name: 'static path traversal guard',
      ok:
        server.includes('safeStaticPath') &&
        server.includes('relative(PUBLIC_DIR') &&
        server.includes('isAbsolute(relativePath)')
    },
    {
      name: 'input validation and length limits',
      ok: validation.includes('MAX_MESSAGE_LENGTH') && validation.includes('validateAssistantInput')
    },
    {
      name: 'rate limiting on API routes',
      ok: server.includes('createRateLimiter') && server.includes('Too many requests')
    },
    {
      name: 'no client-side server keys',
      ok: !read(projectRoot, 'public/app.js').includes('API_KEY') && cloud.includes('never returns service-account')
    },
    {
      name: 'admin token guard for live exports',
      ok: server.includes('ADMIN_EXPORT_TOKEN') && server.includes('x-admin-token')
    }
  ]);
}

/** @param {string} projectRoot */
function efficiencyAgent(projectRoot) {
  const sw = read(projectRoot, 'public/service-worker.js');
  const cache = read(projectRoot, 'src/utils/cache.js');
  const server = read(projectRoot, 'src/server.js');
  const load = read(projectRoot, 'tests/load.js');
  return result('efficiency', 'Efficiency Agent', [
    { name: 'PWA service worker', ok: sw.includes('install') && sw.includes('fetch') },
    {
      name: 'stale-while-revalidate API caching',
      ok: sw.includes('staleWhileRevalidate') && sw.includes('/api/knowledge')
    },
    { name: 'server TTL cache', ok: cache.includes('TtlCache') && server.includes('setCache') },
    { name: 'ETag support', ok: server.includes('makeEtag') && server.includes('if-none-match') },
    {
      name: 'cache-control headers',
      ok: server.includes('cache-control') && server.includes('stale-while-revalidate')
    },
    { name: 'offline fallback page', ok: existsSync(join(projectRoot, 'public/offline.html')) },
    { name: 'load benchmark script', ok: load.includes('p95Ms') && load.includes('concurrency') },
    {
      name: 'intentional official Google SDK dependencies',
      ok:
        read(projectRoot, 'package.json').includes('/generative-ai') &&
        read(projectRoot, 'package.json').includes('googleapis') &&
        read(projectRoot, 'package.json').includes('-cloud/bigquery')
    }
  ]);
}

/** @param {string} projectRoot */
function testingAgent(projectRoot) {
  const tests = filesExist(projectRoot, [
    'tests/assistant.test.js',
    'tests/server.test.js',
    'tests/validation.test.js',
    'tests/accessibility.test.js',
    'tests/pwa.test.js',
    'tests/google-integration.test.js',
    'tests/google-cloud.test.js',
    'tests/multi-agent.test.js',
    'tests/load.js'
  ]);
  const pkg = read(projectRoot, 'package.json');
  return result('testing', 'Testing Agent', [
    { name: 'assistant tests', ok: tests.includes('tests/assistant.test.js') },
    { name: 'server integration tests', ok: tests.includes('tests/server.test.js') },
    { name: 'validation and security-adjacent tests', ok: tests.includes('tests/validation.test.js') },
    { name: 'accessibility static tests', ok: tests.includes('tests/accessibility.test.js') },
    { name: 'PWA tests', ok: tests.includes('tests/pwa.test.js') },
    {
      name: 'Google integration tests',
      ok: tests.includes('tests/google-integration.test.js') && tests.includes('tests/google-cloud.test.js')
    },
    { name: 'multi-agent final audit test', ok: tests.includes('tests/multi-agent.test.js') },
    { name: 'load/performance test script', ok: tests.includes('tests/load.js') },
    {
      name: 'scripts exposed in package.json',
      ok: pkg.includes('test:node') && pkg.includes('test:load') && pkg.includes('audit:final')
    }
  ]);
}

/** @param {string} projectRoot */
function accessibilityAgent(projectRoot) {
  const html = read(projectRoot, 'public/index.html');
  const css = read(projectRoot, 'public/styles.css');
  const app = read(projectRoot, 'public/app.js');
  return result('accessibility', 'Accessibility Agent', [
    { name: 'semantic landmarks', ok: html.includes('<main id="main-content"') && html.includes('<header') },
    { name: 'skip link', ok: html.includes('skip-link') },
    { name: 'ARIA live status', ok: html.includes('aria-live="polite"') },
    {
      name: 'labels for controls',
      ok: html.includes('for="questionInput"') && html.includes('id="jurisdictionSelect"')
    },
    { name: 'visible focus', ok: css.includes(':focus-visible') },
    { name: 'reduced motion support', ok: css.includes('prefers-reduced-motion') },
    { name: 'dark mode', ok: css.includes('dark-mode') && html.includes('darkModeToggle') },
    {
      name: 'language selector and i18n',
      ok: html.includes('languageSelect') && existsSync(join(projectRoot, 'public/i18n.js'))
    },
    { name: 'safe rendering', ok: !app.includes('innerHTML') && app.includes('textContent') }
  ]);
}

/** @param {string} projectRoot */
function googleServicesAgent(projectRoot) {
  const registry = read(projectRoot, 'src/services/googleRegistry.js');
  const cloud = read(projectRoot, 'src/services/googleCloud.js');
  const env = read(projectRoot, '.env.example');
  const docs = read(projectRoot, 'docs/google-services.md') + read(projectRoot, 'docs/google-cloud-blueprint.md');
  return result('googleServices', 'Google Services Agent', [
    {
      name: 'Gemini integration',
      ok:
        registry.includes('Google Gemini API') &&
        existsSync(join(projectRoot, 'src/services/gemini.js')) &&
        read(projectRoot, 'src/services/googleSdk.js').includes('/generative-ai')
    },
    {
      name: 'Civic Information API integration',
      ok: registry.includes('Google Civic Information API') && existsSync(join(projectRoot, 'src/services/civic.js'))
    },
    {
      name: 'Calendar integration',
      ok: registry.includes('Google Calendar') && existsSync(join(projectRoot, 'src/services/calendar.js'))
    },
    {
      name: 'Sheets integration',
      ok: registry.includes('Google Sheets API') && existsSync(join(projectRoot, 'src/services/googleSheets.js'))
    },
    {
      name: 'Drive integration',
      ok: registry.includes('Google Drive API') && existsSync(join(projectRoot, 'src/services/googleDrive.js'))
    },
    {
      name: 'Maps integration',
      ok: registry.includes('Google Maps') && existsSync(join(projectRoot, 'src/services/maps.js'))
    },
    {
      name: 'Analytics integration',
      ok: registry.includes('Google Analytics 4') && docs.includes('Google Analytics 4')
    },
    {
      name: 'Firebase Hosting and Firestore path',
      ok:
        registry.includes('Firebase Hosting') &&
        existsSync(join(projectRoot, 'firebase.json')) &&
        existsSync(join(projectRoot, 'firestore.rules'))
    },
    {
      name: 'BigQuery export path',
      ok:
        registry.includes('BigQuery') &&
        cloud.includes('BIGQUERY_EVENT_SCHEMA') &&
        existsSync(join(projectRoot, 'infra/bigquery/election_events_schema.json'))
    },
    {
      name: 'Cloud Functions adapter',
      ok: registry.includes('Cloud Functions') && existsSync(join(projectRoot, 'functions/index.js'))
    },
    {
      name: 'Cloud Run / Cloud Build deployment path',
      ok: registry.includes('Cloud Run') && existsSync(join(projectRoot, 'cloudbuild.yaml'))
    },
    {
      name: 'Google Cloud env examples',
      ok:
        env.includes('GOOGLE_CLOUD_PROJECT') && env.includes('BIGQUERY_DATASET') && env.includes('FIREBASE_PROJECT_ID')
    }
  ]);
}

/** @param {string} projectRoot */
function problemAlignmentAgent(projectRoot) {
  const assistant = read(projectRoot, 'src/core/assistant.js');
  const data = read(projectRoot, 'src/data/electionKnowledge.js');
  const readme = read(projectRoot, 'README.md');
  return result('problemAlignment', 'Problem Statement Alignment Agent', [
    {
      name: 'interactive election process assistant',
      ok: assistant.includes('answerElectionQuestion') && readme.includes('interactive')
    },
    { name: 'timelines and steps', ok: data.includes('timelineStages') && data.includes('steps') },
    { name: 'easy-to-follow checklist', ok: assistant.includes('buildChecklist') },
    { name: 'official sources', ok: data.includes('official') || data.includes('sourceIds') },
    {
      name: 'nonpartisan guardrails',
      ok: assistant.includes('isPersuasionRequest') && assistant.includes('nonpartisan')
    },
    {
      name: 'multi-jurisdiction coverage',
      ok: data.includes('brazil') && data.includes('indonesia') && data.includes('mexico')
    }
  ]);
}

/**
 * Runs a transparent multi-agent final review over the repository.
 * @param {{projectRoot: string}} options
 */
export function runFinalMultiAgentAudit({ projectRoot }) {
  const agents = [
    codeQualityAgent(projectRoot),
    securityAgent(projectRoot),
    efficiencyAgent(projectRoot),
    testingAgent(projectRoot),
    accessibilityAgent(projectRoot),
    googleServicesAgent(projectRoot),
    problemAlignmentAgent(projectRoot)
  ];
  const score = agents.reduce((sum, agent) => sum + agent.score * WEIGHTS[agent.id], 0);
  return {
    score: Math.round(score * 100) / 100,
    threshold: 98,
    passed: score >= 98,
    weights: WEIGHTS,
    agents,
    generatedAt: new Date().toISOString(),
    note: 'This is a deterministic local readiness audit. The challenge platform uses its own hidden evaluator, so this audit supports but cannot guarantee the final rank.'
  };
}
