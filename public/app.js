import { languages, t } from './i18n.js';
import { initBrowserGoogleServices } from './google-services.js';

const state = {
  knowledge: null,
  currentChecklist: [],
  checklistPrefix: 'ballotguide-checklist-v2',
  lang: localStorage.getItem('ballotguide-lang') || 'en',
  deferredPrompt: null,
  analyticsReady: false
};

const elements = {
  body: document.body,
  offlineBanner: document.querySelector('#offlineIndicator'),
  language: document.querySelector('#languageSelect'),
  persona: document.querySelector('#personaSelect'),
  jurisdiction: document.querySelector('#jurisdictionSelect'),
  electionDate: document.querySelector('#electionDate'),
  timelineCards: document.querySelector('#timelineCards'),
  quickPrompts: document.querySelector('#quickPrompts'),
  assistantForm: document.querySelector('#assistantForm'),
  questionInput: document.querySelector('#questionInput'),
  charCount: document.querySelector('#charCount'),
  status: document.querySelector('#status'),
  answer: document.querySelector('#answer'),
  checklistItems: document.querySelector('#checklistItems'),
  calendarLinks: document.querySelector('#calendarLinks'),
  glossaryTerms: document.querySelector('#glossaryTerms'),
  sourceCards: document.querySelector('#sourceCards'),
  sourceDate: document.querySelector('#sourceDate'),
  expandAll: document.querySelector('#expandAll'),
  resetChecklist: document.querySelector('#resetChecklist'),
  contrastToggle: document.querySelector('#contrastToggle'),
  fontToggle: document.querySelector('#fontToggle'),
  themeToggle: document.querySelector('#darkModeToggle') || document.querySelector('#themeToggle'),
  printButton: document.querySelector('#printButton'),
  installButton: document.querySelector('#installButton'),
  civicForm: document.querySelector('#civicForm'),
  civicAddress: document.querySelector('#civicAddress'),
  civicElectionId: document.querySelector('#civicElectionId'),
  civicResult: document.querySelector('#civicResult'),
  googleServiceCards: document.querySelector('#googleServiceCards')
};

function create(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(options)) {
    if (value === undefined || value === null) continue;
    if (key === 'className') node.className = String(value);
    else if (key === 'text') node.textContent = String(value);
    else if (key === 'htmlFor') node.htmlFor = String(value);
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key === 'hidden') node.hidden = Boolean(value);
    else if (key.startsWith('aria'))
      node.setAttribute(
        key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`),
        String(value)
      );
    else node.setAttribute(key, String(value));
  }
  for (const child of children) node.append(child);
  return node;
}

function translate(key) {
  return t(key, state.lang);
}

function setStatus(message) {
  elements.status.textContent = message;
}

function trackEvent(name, params = {}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, params);
  }
}

function initAnalytics(measurementId) {
  if (state.analyticsReady || !/^G-[A-Z0-9]+$/i.test(measurementId)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    send_page_view: true
  });
  const script = create('script', {
    async: 'true',
    src: `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  });
  document.head.append(script);
  state.analyticsReady = true;
}

async function api(path, options = {}) {
  const start = performance.now();
  const response = await fetch(path, {
    headers: { 'content-type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const duration = Math.round(performance.now() - start);
  trackEvent('api_call', { endpoint: path, duration_ms: duration, status: response.status });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function getPrefs() {
  return {
    persona: elements.persona.value || 'first-time-voter',
    jurisdiction: elements.jurisdiction.value || 'india',
    electionDate: elements.electionDate.value || ''
  };
}

function rememberPrefs() {
  const prefs = getPrefs();
  localStorage.setItem('ballotguide-prefs', JSON.stringify(prefs));
}

function readPrefs() {
  try {
    return JSON.parse(localStorage.getItem('ballotguide-prefs') || '{}');
  } catch {
    return {};
  }
}

function checklistKey() {
  const { persona, jurisdiction, electionDate } = getPrefs();
  return `${state.checklistPrefix}:${persona}:${jurisdiction}:${electionDate || 'no-date'}`;
}

function loadChecklistState() {
  try {
    return JSON.parse(localStorage.getItem(checklistKey()) || '{}');
  } catch {
    return {};
  }
}

function saveChecklistState() {
  const saved = {};
  for (const item of state.currentChecklist) saved[item.id] = Boolean(item.done);
  localStorage.setItem(checklistKey(), JSON.stringify(saved));
}

function getStageSourceIds(stage) {
  const { jurisdiction } = getPrefs();
  if (jurisdiction === 'global') {
    const byJurisdiction = Object.values(stage.sourceIdsByJurisdiction || {}).flat();
    return [...new Set([...(stage.sourceIds || []), ...byJurisdiction])];
  }
  return stage.sourceIdsByJurisdiction?.[jurisdiction] || stage.sourceIds || [];
}

function renderSelectors(data) {
  const saved = readPrefs();
  elements.persona.replaceChildren();
  for (const persona of data.personas || []) {
    elements.persona.append(create('option', { value: persona.id, text: persona.label }));
  }
  elements.jurisdiction.replaceChildren();
  for (const jurisdiction of data.jurisdictions || []) {
    elements.jurisdiction.append(
      create('option', { value: jurisdiction.id, text: `${jurisdiction.label} - ${jurisdiction.authority}` })
    );
  }
  elements.persona.value = saved.persona || 'first-time-voter';
  elements.jurisdiction.value = saved.jurisdiction || 'india';
  elements.electionDate.value = saved.electionDate || '';
}

function renderTimeline(stages) {
  elements.timelineCards.replaceChildren();
  stages.forEach((stage, index) => {
    const details = create('details', { className: 'timeline-card' });
    if (index === 0) details.open = true;
    const summary = create('summary', {}, [
      create('span', { className: 'timeline-number', text: String(index + 1) }),
      create('span', { text: stage.title })
    ]);
    const body = create('div', { className: 'timeline-body' });
    body.append(create('p', { className: 'card-meta', text: stage.timing }));
    body.append(create('p', { text: stage.summary }));
    const sourceTags = create('div', { className: 'tag-list', ariaLabel: `Sources for ${stage.title}` });
    for (const id of getStageSourceIds(stage).slice(0, 8))
      sourceTags.append(create('span', { className: 'tag', text: id }));
    body.append(sourceTags);
    details.append(summary, body);
    elements.timelineCards.append(details);
  });
}

function renderSources(sources, date) {
  elements.sourceDate.textContent = date || 'not available';
  elements.sourceCards.replaceChildren();
  for (const source of sources) {
    const card = create('article', { className: 'source-card' });
    card.append(create('p', { className: 'tag source-jurisdiction', text: source.jurisdiction }));
    card.append(create('h3', { text: source.title }));
    card.append(create('p', { className: 'source-notes', text: source.notes }));
    const link = create('a', {
      href: source.url,
      target: '_blank',
      rel: 'noopener noreferrer',
      text: translate('openSource')
    });
    card.append(link);
    elements.sourceCards.append(card);
  }
}

function renderGlossary(items) {
  elements.glossaryTerms.replaceChildren();
  if (!items.length) {
    elements.glossaryTerms.append(create('p', { className: 'help-text', text: translate('noGlossary') }));
    return;
  }
  for (const item of items) {
    const card = create('article', { className: 'glossary-term' });
    card.append(create('h3', { text: item.term }));
    card.append(create('p', { text: item.plain }));
    elements.glossaryTerms.append(card);
  }
}

function renderQuickPrompts(prompts) {
  elements.quickPrompts.replaceChildren();
  for (const prompt of prompts) {
    const button = create('button', { type: 'button', className: 'prompt-button', text: prompt });
    button.addEventListener('click', () => {
      elements.questionInput.value = prompt;
      updateCharCount();
      askQuestion(prompt);
    });
    elements.quickPrompts.append(button);
  }
}

function renderChecklist(items) {
  const saved = loadChecklistState();
  state.currentChecklist = items.map((item) => ({ ...item, done: saved[item.id] ?? item.done }));
  elements.checklistItems.replaceChildren();
  for (const item of state.currentChecklist) {
    const checkbox = create('input', { type: 'checkbox' });
    checkbox.checked = Boolean(item.done);
    checkbox.addEventListener('change', () => {
      item.done = checkbox.checked;
      saveChecklistState();
      trackEvent('checklist_toggle', { checked: checkbox.checked });
    });
    const label = create('label', { className: 'checklist-label' }, [checkbox, create('span', { text: item.label })]);
    elements.checklistItems.append(create('li', {}, [label]));
  }
}

function renderCalendarLinks(links = []) {
  elements.calendarLinks.replaceChildren();
  if (!links.length) return;
  elements.calendarLinks.append(create('h3', { text: translate('calendar') }));
  const list = create('ul');
  for (const link of links) {
    const item = create('li');
    item.append(
      create('a', {
        href: link.url,
        target: '_blank',
        rel: 'noopener noreferrer',
        text: `${translate('addCalendar')}: ${link.label}`
      })
    );
    list.append(item);
  }
  elements.calendarLinks.append(list);
}

function renderGoogleServices(config = {}) {
  if (!elements.googleServiceCards) return;
  const registry = config.googleServiceRegistry?.services || [];
  elements.googleServiceCards.replaceChildren();
  if (!registry.length) {
    elements.googleServiceCards.append(
      create('p', { className: 'help-text', text: 'Google service status is available from /api/google/status.' })
    );
    return;
  }
  for (const service of registry) {
    const card = create('article', { className: 'service-card' });
    card.append(create('h3', { text: service.name }));
    card.append(
      create('p', {
        className: 'card-meta',
        text: `${service.category} | ${service.configured ? 'configured' : 'demo-ready'} | ${service.productionReady ? 'production path' : 'upgrade path'}`
      })
    );
    card.append(create('p', { text: service.privacyNote }));
    if (service.endpoint) card.append(create('code', { text: service.endpoint }));
    elements.googleServiceCards.append(card);
  }
}

function paragraphList(title, items) {
  if (!items?.length) return null;
  const section = create('section', { className: 'mini-section' });
  section.append(create('h4', { text: title }));
  const list = create('ul');
  for (const item of items) list.append(create('li', { text: item }));
  section.append(list);
  return section;
}

function renderAnswer(data) {
  elements.answer.replaceChildren();
  const meta = create('p', {
    className: 'card-meta',
    text: `${data.jurisdictionLabel || data.jurisdiction} | ${data.mode} | ${data.confidence}`
  });
  const reply = create('p', { className: 'answer-text', text: data.reply });
  elements.answer.append(meta, reply);

  if (data.warnings?.length) elements.answer.append(paragraphList(translate('warnings'), data.warnings));

  if (data.cards?.length) {
    const cardSection = create('section', { className: 'mini-section' });
    cardSection.append(create('h4', { text: translate('cards') }));
    for (const card of data.cards) {
      const article = create('article', { className: 'answer-card' });
      article.append(create('h5', { text: card.title }));
      article.append(create('p', { className: 'card-meta', text: card.timing }));
      article.append(create('p', { text: card.summary }));
      article.append(paragraphList(translate('jurisdictionNotes'), card.jurisdictionNotes) || create('span'));
      article.append(paragraphList(translate('commonMistakes'), card.commonMistakes) || create('span'));
      const tags = create('div', { className: 'tag-list' });
      for (const id of card.sourceIds || []) tags.append(create('span', { className: 'tag', text: id }));
      article.append(tags);
      cardSection.append(article);
    }
    elements.answer.append(cardSection);
  }

  if (data.sources?.length) {
    const sourceList = create('ul', { className: 'answer-source-list' });
    for (const source of data.sources) {
      const item = create('li');
      item.append(create('strong', { text: source.title }), create('br'));
      item.append(create('span', { text: source.notes }), create('br'));
      item.append(
        create('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer', text: translate('openSource') })
      );
      sourceList.append(item);
    }
    elements.answer.append(create('h4', { text: translate('sourcesUsed') }), sourceList);
  }

  if (data.nextQuestions?.length) {
    elements.answer.append(paragraphList(translate('nextQuestions'), data.nextQuestions));
    renderQuickPrompts(data.nextQuestions);
  }
  if (data.checklist?.length) renderChecklist(data.checklist);
  renderCalendarLinks(data.calendarLinks || []);
  if (data.glossary?.length) renderGlossary(data.glossary);
  elements.answer.focus();
}

function updateCharCount() {
  elements.charCount.textContent = `${elements.questionInput.value.length} / ${elements.questionInput.maxLength}`;
}

async function askQuestion(question) {
  const clean = question.trim();
  if (!clean) return;
  const prefs = getPrefs();
  rememberPrefs();
  setStatus(translate('loading'));
  elements.answer.setAttribute('aria-busy', 'true');
  try {
    const data = await api('/api/assistant', {
      method: 'POST',
      body: JSON.stringify({
        message: clean,
        persona: prefs.persona,
        jurisdiction: prefs.jurisdiction,
        electionDate: prefs.electionDate
      })
    });
    setStatus(translate('guidanceReady'));
    renderAnswer(data);
    trackEvent('assistant_answer', { jurisdiction: prefs.jurisdiction, mode: data.mode });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    setStatus(message);
    elements.answer.replaceChildren(create('p', { text: message }));
  } finally {
    elements.answer.removeAttribute('aria-busy');
  }
}

function applyTranslations() {
  document.documentElement.lang = state.lang;
  for (const option of languages) {
    if (!elements.language.querySelector(`option[value="${option.code}"]`)) {
      elements.language.append(create('option', { value: option.code, text: option.label }));
    }
  }
  elements.language.value = state.lang;
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = translate(node.getAttribute('data-i18n'));
  }
  for (const node of document.querySelectorAll('[data-i18n-placeholder]')) {
    node.setAttribute('placeholder', translate(node.getAttribute('data-i18n-placeholder')));
  }
  elements.themeToggle.textContent = elements.body.classList.contains('dark-mode')
    ? translate('lightMode')
    : translate('darkMode');
  setStatus(translate('ready'));
}

function setupDisplayPrefs() {
  if (localStorage.getItem('ballotguide-dark') === 'true') elements.body.classList.add('dark-mode');
  if (localStorage.getItem('ballotguide-contrast') === 'true') elements.body.classList.add('high-contrast');
  if (localStorage.getItem('ballotguide-large-text') === 'true') elements.body.classList.add('large-text');
  elements.themeToggle.setAttribute('aria-pressed', String(elements.body.classList.contains('dark-mode')));
  elements.contrastToggle.setAttribute('aria-pressed', String(elements.body.classList.contains('high-contrast')));
  elements.fontToggle.setAttribute('aria-pressed', String(elements.body.classList.contains('large-text')));
}

function setupOnlineStatus() {
  const update = () => {
    const offline = !navigator.onLine;
    elements.offlineBanner.hidden = !offline;
    elements.offlineBanner.textContent = offline ? translate('offline') : translate('online');
  };
  window.addEventListener('online', update);
  window.addEventListener('offline', update);
  update();
}

function setupInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    state.deferredPrompt = event;
    elements.installButton.hidden = false;
  });
  elements.installButton.addEventListener('click', async () => {
    if (!state.deferredPrompt) return;
    state.deferredPrompt.prompt();
    const choice = await state.deferredPrompt.userChoice;
    trackEvent('pwa_install_prompt', { outcome: choice.outcome });
    state.deferredPrompt = null;
    elements.installButton.hidden = true;
  });
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then(() => {
        trackEvent('service_worker_registered');
      })
      .catch(() => {
        trackEvent('service_worker_failed');
      });
  });
}

async function loadConfig() {
  try {
    const config = await api('/api/config');
    if (config.analytics?.enabled) initAnalytics(config.analytics.measurementId);
    await initBrowserGoogleServices({
      gaMeasurementId: config.analytics?.measurementId || config.firebase?.config?.measurementId,
      firebase: config.firebase,
      mapsApiKey: config.googleServices?.mapsPlatform ? config.mapsApiKey : ''
    });
    renderGoogleServices(config);
  } catch {
    // Config is optional; the app remains fully usable in local demo mode.
  }
}

async function initKnowledge() {
  const data = await api('/api/knowledge');
  state.knowledge = data;
  renderSelectors(data);
  renderTimeline(data.stages || []);
  renderSources(data.sources || [], data.researchLastChecked);
  renderQuickPrompts(data.quickPrompts || []);
  renderGlossary([]);
  renderChecklist([
    { id: 'default-1', label: 'Ask the assistant for your election timeline.', done: false },
    { id: 'default-2', label: 'Verify exact deadlines using the official election authority.', done: false },
    { id: 'default-3', label: 'Save accepted documents and polling-place details.', done: false }
  ]);
  renderCalendarLinks([]);
}

function setupEvents() {
  elements.language.addEventListener('change', () => {
    state.lang = elements.language.value;
    localStorage.setItem('ballotguide-lang', state.lang);
    applyTranslations();
    if (state.knowledge) {
      renderSources(state.knowledge.sources || [], state.knowledge.researchLastChecked);
      renderGlossary([]);
    }
  });
  elements.questionInput.addEventListener('input', updateCharCount);
  elements.assistantForm.addEventListener('submit', (event) => {
    event.preventDefault();
    askQuestion(elements.questionInput.value);
  });
  elements.expandAll.addEventListener('click', () => {
    const details = [...document.querySelectorAll('#timelineCards details')];
    const shouldOpen = details.some((detail) => !detail.open);
    details.forEach((detail) => {
      detail.open = shouldOpen;
    });
    elements.expandAll.textContent = shouldOpen ? translate('collapseAll') : translate('expandAll');
  });
  elements.resetChecklist.addEventListener('click', () => {
    localStorage.removeItem(checklistKey());
    renderChecklist(state.currentChecklist.map((item) => ({ ...item, done: false })));
  });
  elements.themeToggle.addEventListener('click', () => {
    elements.body.classList.toggle('dark-mode');
    localStorage.setItem('ballotguide-dark', String(elements.body.classList.contains('dark-mode')));
    elements.themeToggle.setAttribute('aria-pressed', String(elements.body.classList.contains('dark-mode')));
    elements.themeToggle.textContent = elements.body.classList.contains('dark-mode')
      ? translate('lightMode')
      : translate('darkMode');
  });
  elements.contrastToggle.addEventListener('click', () => {
    elements.body.classList.toggle('high-contrast');
    localStorage.setItem('ballotguide-contrast', String(elements.body.classList.contains('high-contrast')));
    elements.contrastToggle.setAttribute('aria-pressed', String(elements.body.classList.contains('high-contrast')));
  });
  elements.fontToggle.addEventListener('click', () => {
    elements.body.classList.toggle('large-text');
    localStorage.setItem('ballotguide-large-text', String(elements.body.classList.contains('large-text')));
    elements.fontToggle.setAttribute('aria-pressed', String(elements.body.classList.contains('large-text')));
  });
  elements.printButton.addEventListener('click', () => window.print());
  for (const element of [elements.persona, elements.jurisdiction, elements.electionDate]) {
    element.addEventListener('change', () => {
      rememberPrefs();
      if (state.knowledge) renderTimeline(state.knowledge.stages || []);
      renderChecklist(state.currentChecklist);
    });
  }
  elements.civicForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    elements.civicResult.textContent = translate('checking');
    try {
      const data = await api('/api/civic/voter-info', {
        method: 'POST',
        body: JSON.stringify({
          address: elements.civicAddress.value,
          electionId: elements.civicElectionId.value
        })
      });
      elements.civicResult.textContent = JSON.stringify(data, null, 2);
    } catch (error) {
      elements.civicResult.textContent = error instanceof Error ? error.message : String(error);
    }
  });
}

setupDisplayPrefs();
applyTranslations();
setupEvents();
setupOnlineStatus();
setupInstallPrompt();
registerServiceWorker();
updateCharCount();
loadConfig();
initKnowledge().catch((error) => {
  setStatus(error instanceof Error ? error.message : String(error));
});
