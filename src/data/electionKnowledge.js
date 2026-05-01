// @ts-check

/** Date on which bundled research links were last reviewed. */
export const SOURCE_LAST_CHECKED = '2026-04-27';

/**
 * Supported jurisdiction metadata used by validation, UI selectors, and prompts.
 * @type {Array<{id: string, label: string, shortLabel: string, authority: string, languageHint: string}>}
 */
export const jurisdictions = [
  {
    id: 'india',
    label: 'India',
    shortLabel: 'India',
    authority: 'Election Commission of India (ECI)',
    languageHint: 'English / Hindi and regional languages'
  },
  {
    id: 'us',
    label: 'United States',
    shortLabel: 'US',
    authority: 'State and local election offices, Vote.gov, NASS',
    languageHint: 'English / Spanish where offered locally'
  },
  {
    id: 'brazil',
    label: 'Brazil',
    shortLabel: 'Brazil',
    authority: 'Tribunal Superior Eleitoral (TSE)',
    languageHint: 'Portuguese'
  },
  {
    id: 'indonesia',
    label: 'Indonesia',
    shortLabel: 'Indonesia',
    authority: 'Komisi Pemilihan Umum (KPU)',
    languageHint: 'Bahasa Indonesia'
  },
  {
    id: 'mexico',
    label: 'Mexico',
    shortLabel: 'Mexico',
    authority: 'Instituto Nacional Electoral (INE)',
    languageHint: 'Spanish'
  },
  {
    id: 'global',
    label: 'General / compare',
    shortLabel: 'Compare',
    authority: 'Use your official election authority',
    languageHint: 'Plain language comparison'
  }
];

export const jurisdictionIds = jurisdictions.map((jurisdiction) => jurisdiction.id);

/**
 * Official and developer sources used by the bundled knowledge base.
 * @type {Array<{id: string, title: string, url: string, jurisdiction: string, notes: string}>}
 */
export const sources = [
  {
    id: 'eci-register',
    title: 'Election Commission of India - How to Register',
    url: 'https://www.eci.gov.in/faq/en/how-to-register/',
    jurisdiction: 'India',
    notes:
      'Online registration guidance for eligible Indian citizens; Form 6 is the standard form for new general voters.'
  },
  {
    id: 'eci-forms',
    title: 'Voters Services Portal - Forms Dashboard',
    url: 'https://voters.eci.gov.in/home/forms',
    jurisdiction: 'India',
    notes: 'Official forms for new registration, address changes, corrections, and EPIC replacement.'
  },
  {
    id: 'eci-how-to-vote',
    title: 'Election Commission of India - How to Vote',
    url: 'https://www.eci.gov.in/faq/en/how-to-vote/',
    jurisdiction: 'India',
    notes:
      'Explains voter-list status, polling booth, candidates, dates, timings, identity documents, and EVM information.'
  },
  {
    id: 'eci-mcc',
    title: 'Election Commission of India - Model Code of Conduct',
    url: 'https://www.eci.gov.in/mcc/',
    jurisdiction: 'India',
    notes:
      'MCC guidance for parties and candidates, including peaceful polling, no bribery or intimidation, and restricted campaigning near polling stations.'
  },
  {
    id: 'eci-nomination',
    title: 'Election Commission of India - Candidate Nomination',
    url: 'https://www.eci.gov.in/candidate-nomination',
    jurisdiction: 'India',
    notes: 'Online nomination support for forms, affidavits, and security deposit workflows.'
  },
  {
    id: 'eci-evm-vvpat',
    title: 'Election Commission of India - EVM/VVPAT',
    url: 'https://www.eci.gov.in/evm-vvpat',
    jurisdiction: 'India',
    notes: 'Official EVM and VVPAT materials for voters and election officials.'
  },
  {
    id: 'eci-cvigil',
    title: 'Election Commission of India - cVIGIL Citizen App',
    url: 'https://www.eci.gov.in/cvigil-app',
    jurisdiction: 'India',
    notes:
      'Citizen reporting channel for Model Code of Conduct violations with location, time, photo, or video evidence.'
  },
  {
    id: 'vote-gov-register',
    title: 'Vote.gov - Register to Vote',
    url: 'https://vote.gov/register',
    jurisdiction: 'United States',
    notes: 'Official US registration portal; deadlines and methods vary by state or territory.'
  },
  {
    id: 'usa-gov-how-to-vote',
    title: 'USAGov - How, When, and Where to Vote',
    url: 'https://www.usa.gov/how-to-vote',
    jurisdiction: 'United States',
    notes: 'Explains in-person, early, absentee, and vote-by-mail options and points voters to state rules.'
  },
  {
    id: 'nass-can-i-vote',
    title: 'NASS - Can I Vote',
    url: 'https://www.nass.org/can-I-vote',
    jurisdiction: 'United States',
    notes:
      'Nonpartisan portal from state election officials for registration, status, polling place, ID, absentee, and early voting resources.'
  },
  {
    id: 'tse-elections',
    title: 'TSE Brazil - Elections',
    url: 'https://international.tse.jus.br/en/elections',
    jurisdiction: 'Brazil',
    notes:
      'TSE English portal covering the election process, voter registration, candidate registration, electronic voting machine, accessibility, statistics, and reports.'
  },
  {
    id: 'tse-process',
    title: 'TSE Brazil - Election Process in Brazil',
    url: 'https://international.tse.jus.br/en/elections/election-process-in-brazil',
    jurisdiction: 'Brazil',
    notes:
      'Describes Brazil election stages beyond voting and counting, including voter registration, candidacy, financial reporting, logistics, and post-election activities.'
  },
  {
    id: 'tse-calendar',
    title: 'TSE Brazil - Calendario eleitoral',
    url: 'https://www.tse.jus.br/eleicoes/eleicoes-2026/calendario-eleitoral',
    jurisdiction: 'Brazil',
    notes: 'Official election calendar area for exact dates and deadlines by election cycle.'
  },
  {
    id: 'tse-candidates',
    title: 'TSE Brazil - Divulgacao de Candidaturas e Contas Eleitorais',
    url: 'https://divulgacandcontas.tse.jus.br/',
    jurisdiction: 'Brazil',
    notes: 'Candidate and campaign finance disclosure system for official candidate information.'
  },
  {
    id: 'tse-evm',
    title: 'TSE Brazil - Electronic Voting Machine',
    url: 'https://international.tse.jus.br/en/elections/electronic-voting-machine-evm',
    jurisdiction: 'Brazil',
    notes:
      'Official electronic ballot box information, including history, security, tests, paper ballot, auditability, and transparency materials.'
  },
  {
    id: 'kpu-home',
    title: 'KPU Indonesia - Official Portal',
    url: 'https://www.kpu.go.id/',
    jurisdiction: 'Indonesia',
    notes: 'Official KPU portal for Indonesian election information, regulations, news, and public notices.'
  },
  {
    id: 'kpu-info',
    title: 'KPU Indonesia - Info Pemilu',
    url: 'https://infopemilu.kpu.go.id/',
    jurisdiction: 'Indonesia',
    notes:
      'KPU public election information portal with election stages, candidates, polling/counting publications, and result recapitulation information.'
  },
  {
    id: 'kpu-schedule',
    title: 'KPU Indonesia - Tahapan dan Jadwal Pemilu',
    url: 'https://infopemilu.kpu.go.id/Pemilu/Peserta_pemilu',
    jurisdiction: 'Indonesia',
    notes:
      'Official schedule page for the 2024 general election stages, including voter data updates, candidate nomination, campaign, quiet period, voting, counting, and recapitulation.'
  },
  {
    id: 'kpu-pilkada',
    title: 'KPU Indonesia - Tahapan dan Jadwal Pemilihan',
    url: 'https://infopemilu.kpu.go.id/Pemilihan/Pilkada',
    jurisdiction: 'Indonesia',
    notes:
      'Official local election stages and schedule reference for planning, voter-list updates, candidate registration, campaign, voting, and recapitulation.'
  },
  {
    id: 'ine-home',
    title: 'INE Mexico - Official Portal',
    url: 'https://portal.ine.mx/',
    jurisdiction: 'Mexico',
    notes: 'Official INE portal for Mexico election services and public election information.'
  },
  {
    id: 'ine-credencial',
    title: 'INE Mexico - Credencial para Votar',
    url: 'https://ine.mx/credencial/',
    jurisdiction: 'Mexico',
    notes: 'Official voter credential information for enrollment, updates, replacement, and requirements.'
  },
  {
    id: 'ine-servicios',
    title: 'INE Mexico - Servicios INE',
    url: 'https://ine.mx/servicios-ine/',
    jurisdiction: 'Mexico',
    notes: 'INE service directory for voter services, official tools, and election resources.'
  },
  {
    id: 'ine-casilla',
    title: 'INE Mexico - Ubica tu Casilla',
    url: 'https://ubicatucasilla.ine.mx/',
    jurisdiction: 'Mexico',
    notes: 'Official polling-place lookup tool used during active election processes when available.'
  },
  {
    id: 'ine-prep',
    title: 'INE Mexico - PREP',
    url: 'https://ine.mx/voto-y-elecciones/prep/',
    jurisdiction: 'Mexico',
    notes: 'Preliminary Electoral Results Program publishing preliminary results from polling-station tally sheets.'
  },
  {
    id: 'ine-results',
    title: 'INE Mexico - Resultados Electorales',
    url: 'https://www.ine.mx/voto-y-elecciones/resultados-electorales/',
    jurisdiction: 'Mexico',
    notes:
      'Official election statistics and results resources, including public, verifiable information by polling place, section, district, municipality, and entity.'
  },
  {
    id: 'google-civic-info',
    title: 'Google Civic Information API',
    url: 'https://developers.google.com/civic-information/',
    jurisdiction: 'United States',
    notes:
      'Google service for supported US election data, polling places, early vote locations, candidates, and election officials when coverage exists.'
  },
  {
    id: 'google-gemini',
    title: 'Gemini API - Google AI for Developers',
    url: 'https://ai.google.dev/gemini-api/docs',
    jurisdiction: 'Global',
    notes:
      'Optional server-side natural-language enhancement. The project keeps prompts grounded in local research cards.'
  },
  {
    id: 'google-calendar',
    title: 'Google Calendar API - JavaScript Quickstart',
    url: 'https://developers.google.com/workspace/calendar/api/quickstart/js',
    jurisdiction: 'Global',
    notes: 'Used as a design reference; the app generates no-auth Google Calendar event links for planning reminders.'
  },
  {
    id: 'google-sheets',
    title: 'Google Sheets API - spreadsheets.values.get',
    url: 'https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/get',
    jurisdiction: 'Global',
    notes:
      'Optional service for loading externally maintained research rows or translation tables from a configured public/private spreadsheet.'
  },
  {
    id: 'google-drive',
    title: 'Google Drive API - REST v3',
    url: 'https://developers.google.com/workspace/drive/api/reference/rest/v3',
    jurisdiction: 'Global',
    notes: 'Optional service for listing an approved research folder of official PDFs, circulars, and source snapshots.'
  },
  {
    id: 'google-analytics',
    title: 'Google tag API reference',
    url: 'https://developers.google.com/tag-platform/gtagjs/reference',
    jurisdiction: 'Global',
    notes:
      'Optional privacy-conscious telemetry integration for page views, API latency, and Core Web Vitals events when a measurement ID is configured.'
  },
  {
    id: 'google-maps',
    title: 'Google Maps JavaScript API and Places',
    url: 'https://developers.google.com/maps/documentation/javascript/places-js',
    jurisdiction: 'Global',
    notes:
      'Optional browser-side map integration path for polling place visualization when a restricted public Maps key is configured.'
  }
];

/** @type {Array<{id: string, label: string, goals: string[]}>} */
export const personas = [
  {
    id: 'first-time-voter',
    label: 'First-time voter',
    goals: ['Check eligibility', 'Register or update details', 'Know what to carry', 'Understand voting day']
  },
  {
    id: 'candidate-agent',
    label: 'Candidate or campaign volunteer',
    goals: [
      'Understand nomination',
      'Track campaign-rule responsibilities',
      'Know polling-day restrictions',
      'Prepare for counting'
    ]
  },
  {
    id: 'teacher',
    label: 'Teacher or civic educator',
    goals: ['Explain the process simply', 'Use neutral classroom activities', 'Avoid partisan content']
  },
  {
    id: 'accessibility',
    label: 'Voter needing accessibility support',
    goals: ['Find accessible options', 'Plan documents and assistance', 'Know complaint channels']
  },
  {
    id: 'election-worker',
    label: 'Election worker',
    goals: ['Explain roles', 'Understand polling flow', 'Communicate clearly to voters']
  }
];

/**
 * Seven-stage election process roadmap. Notes are intentionally generic where laws vary.
 * @type {Array<{
 *   id: string,
 *   title: string,
 *   shortTitle: string,
 *   timing: string,
 *   summary: string,
 *   keywords: string[],
 *   steps: string[],
 *   india: string[], us: string[], brazil: string[], indonesia: string[], mexico: string[],
 *   commonMistakes: string[],
 *   sourceIds: string[],
 *   sourceIdsByJurisdiction: Record<string, string[]>
 * }>}
 */
export const timelineStages = [
  {
    id: 'eligibility-registration',
    title: '1. Eligibility and registration',
    shortTitle: 'Register',
    timing: 'Months before voting, and before the jurisdiction deadline',
    summary:
      'The first step is to confirm eligibility, register or update details, and verify that your name appears in the official voter list.',
    keywords: [
      'register',
      'registration',
      'eligibility',
      'form 6',
      'voter list',
      'electoral roll',
      'status',
      'epic',
      'voter id',
      'address change',
      'deadline',
      'credential',
      'credencial',
      'titulo eleitoral',
      'daftar pemilih'
    ],
    steps: [
      'Check age, citizenship, residence, and any local eligibility rules.',
      'Submit the correct registration, update, transfer, or credential form through the official election authority channel.',
      'Save the acknowledgement or reference number and track application status.',
      'Before polling, verify that your name appears in the official voter list or equivalent register.'
    ],
    india: [
      'For India, ECI guidance says eligible citizens who have attained 18 years on a qualifying date can register online; general voters use Form 6.',
      'Use the Voters Services Portal forms dashboard for new registration, address change, corrections, and EPIC replacement.',
      'Check enrollment status before polling because a voter card alone is not enough if your name is missing from the roll.'
    ],
    us: [
      'For the United States, registration deadlines and methods vary by state or territory. Vote.gov and state election offices are the source of truth.',
      'Use Can I Vote or your state election office to check registration status and polling-place information.'
    ],
    brazil: [
      'For Brazil, TSE election materials describe voter registration as a core stage of the process. Use TSE or the regional electoral court service for exact registration, transfer, and regularization steps.',
      'Confirm polling location and voter status through the official Electoral Justice service, especially after moving or needing biometric updates.'
    ],
    indonesia: [
      'For Indonesia, KPU schedule pages identify voter data updating and voter-list preparation as early election stages. Verify your status through official KPU channels when available.',
      'For local elections, KPU publishes separate stages for data handover, voter-list updating, and list preparation.'
    ],
    mexico: [
      'For Mexico, INE voter credential services are central: enroll, update address, renew, replace, or correct your Credencial para Votar through official INE channels.',
      'Check deadlines early because credential procedures usually close before the campaign and voting period.'
    ],
    commonMistakes: [
      'Assuming a card, credential, or old confirmation is enough without checking the latest voter list.',
      'Missing the registration, transfer, or update deadline after moving.',
      'Using unofficial websites that collect unnecessary personal data.'
    ],
    sourceIds: ['eci-register', 'eci-forms', 'eci-how-to-vote', 'vote-gov-register', 'nass-can-i-vote'],
    sourceIdsByJurisdiction: {
      india: ['eci-register', 'eci-forms', 'eci-how-to-vote'],
      us: ['vote-gov-register', 'nass-can-i-vote'],
      brazil: ['tse-elections', 'tse-process'],
      indonesia: ['kpu-home', 'kpu-info', 'kpu-schedule', 'kpu-pilkada'],
      mexico: ['ine-credencial', 'ine-servicios']
    }
  },
  {
    id: 'schedule-notification',
    title: '2. Election announcement and official schedule',
    shortTitle: 'Schedule',
    timing: 'When the election authority announces the poll program',
    summary:
      'The election authority publishes dates such as notification, nomination, campaign, quiet period, polling, counting, and final declaration. Exact dates differ by election.',
    keywords: [
      'schedule',
      'timeline',
      'dates',
      'notification',
      'poll date',
      'counting date',
      'when',
      'phase',
      'calendar',
      'calendario',
      'jadwal',
      'masa tenang'
    ],
    steps: [
      'Find the official election schedule for your constituency, state, municipality, or country.',
      'Note registration cutoffs, nomination deadlines, campaign windows, quiet or silence periods, poll hours, and counting dates.',
      'Add important dates to a calendar and re-check them near voting day.',
      'For multi-phase elections, verify the phase for your exact location.'
    ],
    india: [
      'For India, the official ECI or Chief Electoral Officer notification is authoritative for dates and phases.',
      'Once an election is announced, the Model Code of Conduct generally becomes the key behavioral framework for parties and candidates.'
    ],
    us: [
      'For the United States, election dates and deadlines are administered by state and local election offices. Google Civic Information API can return supported election data for US addresses when available.'
    ],
    brazil: [
      'For Brazil, TSE maintains election calendar pages for each cycle. The official calendar controls registration, candidacy, campaign, voting, and result milestones.',
      'Brazilian elections generally follow the official Electoral Justice calendar, and TSE materials note national election patterns such as regular elections in even years.'
    ],
    indonesia: [
      'For Indonesia, KPU publishes formal stages and schedules. General election schedules include voter data, participant registration, nomination, campaign, quiet period, voting/counting, and recapitulation.',
      'Local elections have their own KPU schedule pages and dates.'
    ],
    mexico: [
      'For Mexico, INE and local institutes publish the official calendar for federal and local processes. Use INE services for national tools and official calendar links for exact dates.',
      'Do not treat PREP opening times or media coverage as the same as legal deadlines.'
    ],
    commonMistakes: [
      'Relying on social media screenshots for dates.',
      'Confusing poll date with registration deadline, quiet period, early voting, or counting windows.',
      'Using a national date when your local phase or district has a different schedule.'
    ],
    sourceIds: ['eci-mcc', 'google-civic-info', 'vote-gov-register', 'usa-gov-how-to-vote'],
    sourceIdsByJurisdiction: {
      india: ['eci-mcc'],
      us: ['vote-gov-register', 'usa-gov-how-to-vote', 'google-civic-info'],
      brazil: ['tse-calendar', 'tse-elections', 'tse-process'],
      indonesia: ['kpu-schedule', 'kpu-pilkada'],
      mexico: ['ine-home', 'ine-servicios']
    }
  },
  {
    id: 'nomination-candidates',
    title: '3. Candidate nomination and scrutiny',
    shortTitle: 'Nomination',
    timing: 'After notification and before campaign finalization',
    summary:
      'Candidates or parties file required papers, declarations, deposits, and disclosures. Election officials verify requirements and publish official candidate lists.',
    keywords: [
      'candidate',
      'nomination',
      'affidavit',
      'deposit',
      'scrutiny',
      'withdrawal',
      'symbol',
      'agent',
      'candidacy',
      'candidate registration',
      'pencalonan',
      'candidaturas'
    ],
    steps: [
      'Candidate or party prepares nomination papers, declarations, disclosures, and any required deposit or support evidence.',
      'Election officials receive and scrutinize documents under election rules.',
      'Valid nominations proceed to the official ballot; withdrawals or substitutions happen only within official windows.',
      'Voters review official candidate lists and disclosures before voting.'
    ],
    india: [
      'ECI provides online nomination support so candidates can fill nomination forms, upload affidavit material, and deposit security money online.'
    ],
    us: [
      'Candidate filing rules vary by state and office. Voters should use state or local election office candidate lists for official ballot information.'
    ],
    brazil: [
      'TSE materials list candidate registration and campaign finance reporting as major election process stages.',
      'Use the TSE candidate and accounts disclosure system for official candidate information and campaign finance data.'
    ],
    indonesia: [
      'KPU schedule pages list candidate nomination stages for presidential, legislative, and local elections, with distinct windows for registration, verification, and determination.',
      'Use KPU candidate and election participant publications rather than campaign posters as the official list.'
    ],
    mexico: [
      'For Mexico, candidate registration and ballot information are administered by INE and local electoral institutes depending on the office. Use official INE or local institute resources.'
    ],
    commonMistakes: [
      'Treating campaign posters as the final candidate list.',
      'Forgetting that nomination, withdrawal, replacement, and verification dates are strict.',
      'Using unofficial candidate lists without matching them to the official ballot.'
    ],
    sourceIds: ['eci-nomination', 'nass-can-i-vote'],
    sourceIdsByJurisdiction: {
      india: ['eci-nomination'],
      us: ['nass-can-i-vote'],
      brazil: ['tse-process', 'tse-candidates'],
      indonesia: ['kpu-schedule', 'kpu-info'],
      mexico: ['ine-home', 'ine-servicios']
    }
  },
  {
    id: 'campaign-mcc',
    title: '4. Campaign period and conduct rules',
    shortTitle: 'Campaign',
    timing: 'From announcement through the campaign period, ending before voting according to local rules',
    summary:
      'Campaigning is allowed only within rules intended to keep the election fair, peaceful, transparent, and free from intimidation, bribery, misuse of public resources, or disinformation.',
    keywords: [
      'campaign',
      'mcc',
      'model code',
      'code of conduct',
      'bribery',
      'silence period',
      'quiet period',
      'rally',
      'complaint',
      'violation',
      'cvigil',
      'masa tenang',
      'campanha',
      'campana'
    ],
    steps: [
      'Follow official campaign permissions, spending, reporting, and advertising rules.',
      'Avoid intimidation, bribery, hate speech, impersonation, and campaigning where restricted.',
      'Respect quiet or silence periods and polling-station buffer restrictions.',
      'Report suspected violations through official complaint channels.'
    ],
    india: [
      'ECI MCC guidance restricts conduct such as bribery, voter intimidation, impersonation, canvassing within 100 meters of polling stations, and public meetings during the 48 hours ending with the close of poll.',
      'cVIGIL lets citizens report MCC violations with incident details, location, time, photos, or videos.'
    ],
    us: [
      'Campaigning and electioneering buffer-zone rules vary by state and locality; check the state or local election office.'
    ],
    brazil: [
      'TSE materials include disinformation, political parties, campaign finance, and candidate accounts as process areas. Use TSE or TRE guidance for advertising, spending, and reporting rules.',
      'The official candidate/accounts system is the reliable place to check registered candidate and finance information.'
    ],
    indonesia: [
      'KPU schedule pages distinguish campaign periods from quiet periods. Avoid campaigning during masa tenang and follow KPU and supervisory body rules for lawful campaigning.',
      'Use official KPU pages and applicable regulations for exact campaign windows and candidate/party permissions.'
    ],
    mexico: [
      'For Mexico, campaign and quiet-period rules depend on the electoral process and are administered by INE and local bodies. Use official INE/local institute guidance for deadlines and restrictions.'
    ],
    commonMistakes: [
      'Sharing unverified campaign misinformation.',
      'Assuming all campaign activity is allowed at or near the polling place.',
      'Confusing civic education with persuasion for or against a candidate.'
    ],
    sourceIds: ['eci-mcc', 'eci-cvigil', 'nass-can-i-vote'],
    sourceIdsByJurisdiction: {
      india: ['eci-mcc', 'eci-cvigil'],
      us: ['nass-can-i-vote'],
      brazil: ['tse-process', 'tse-candidates'],
      indonesia: ['kpu-schedule', 'kpu-pilkada'],
      mexico: ['ine-home', 'ine-servicios']
    }
  },
  {
    id: 'pre-poll-readiness',
    title: '5. Before voting day',
    shortTitle: 'Prepare',
    timing: 'One to two weeks before voting, then again the day before',
    summary:
      'Prepare by checking your name, polling place, documents, transportation, accessibility needs, ballot or candidate information, and official poll hours.',
    keywords: [
      'polling booth',
      'polling place',
      'what to carry',
      'id',
      'document',
      'accessibility',
      'voter slip',
      'prepare',
      'before election',
      'casilla',
      'local de votacao',
      'tps'
    ],
    steps: [
      'Verify registration and polling location through official tools.',
      'Confirm accepted identity documents and poll hours.',
      'Review official candidate and ballot information.',
      'Plan accessibility support, transport, childcare, work leave, and backup time for queues.'
    ],
    india: [
      'ECI says voters can find polling booth, contesting candidates, election dates and timings, identity cards, and EVM information through official channels.'
    ],
    us: [
      'US voters should check state-specific ID requirements, early voting, absentee or vote-by-mail rules, and polling place details.'
    ],
    brazil: [
      'Brazilian voters should verify polling location and voter status through TSE/Electoral Justice services and check accessibility support if needed.',
      'TSE materials provide official EVM and accessibility information for voters.'
    ],
    indonesia: [
      'Indonesian voters should verify voter-list status, polling place information, and official voting requirements through KPU channels.',
      'The KPU election information portal publishes polling and counting information during active processes.'
    ],
    mexico: [
      'Mexican voters should confirm their Credencial para Votar status and polling place. INE provides Ubica tu Casilla during active election periods.',
      'Keep official credential and accepted documents ready before election day.'
    ],
    commonMistakes: [
      'Waiting until polling day to discover a changed polling place.',
      'Bringing only a non-accepted document where ID is required.',
      'Not planning accessibility needs or travel time until the last moment.'
    ],
    sourceIds: ['eci-how-to-vote', 'usa-gov-how-to-vote', 'nass-can-i-vote'],
    sourceIdsByJurisdiction: {
      india: ['eci-how-to-vote'],
      us: ['usa-gov-how-to-vote', 'nass-can-i-vote'],
      brazil: ['tse-elections', 'tse-evm'],
      indonesia: ['kpu-info', 'kpu-pilkada'],
      mexico: ['ine-credencial', 'ine-casilla', 'ine-servicios']
    }
  },
  {
    id: 'polling-day',
    title: '6. Voting day',
    shortTitle: 'Vote',
    timing: 'During official poll hours',
    summary:
      'At the polling place, officials verify eligibility, issue access to the ballot or voting device, protect secrecy, and guide voters through the process.',
    keywords: [
      'vote',
      'voting',
      'poll day',
      'evm',
      'vvpat',
      'ballot',
      'queue',
      'ink',
      'polling station',
      'secrecy',
      'mistake',
      'urna',
      'tps',
      'casilla'
    ],
    steps: [
      'Arrive during official poll hours and follow polling staff instructions.',
      'Show required identification or complete the local verification process.',
      'Cast your vote privately. Ask an official for procedural help if needed.',
      'Do not photograph a secret ballot unless your jurisdiction expressly allows it.'
    ],
    india: [
      'In India, ECI states that EVMs include a control unit and balloting unit; VVPAT is part of the transparency process.',
      'Polling-day MCC guidance asks parties and candidates to cooperate with election duty officers and keep polling peaceful and orderly.'
    ],
    us: [
      'In the United States, voting methods differ by state and may include in-person Election Day voting, early voting, absentee voting, and vote by mail.'
    ],
    brazil: [
      'Brazil uses electronic voting machines. TSE materials cover the electronic ballot box, security, public safety tests, auditability, and transparency.',
      'Follow instructions from polling officials and use official TSE/TRE channels for polling-place or accessibility questions.'
    ],
    indonesia: [
      'In Indonesia, voting and counting happen at polling stations, and KPU publications describe vote-counting data and recapitulation through official levels.',
      'Follow polling officials at the TPS and rely on KPU channels for official forms and vote-count publications.'
    ],
    mexico: [
      'In Mexico, voters use the assigned casilla and official credential. INE tools and local authorities provide polling-place information during active elections.',
      'Follow casilla officials for procedural help and keep the vote secret.'
    ],
    commonMistakes: [
      'Leaving the polling place without asking officials if a procedural issue occurs.',
      'Sharing photos or personal information in a way that violates local secrecy rules.',
      'Relying on unofficial crowd reports instead of checking official poll hours and locations.'
    ],
    sourceIds: ['eci-how-to-vote', 'eci-evm-vvpat', 'eci-mcc', 'usa-gov-how-to-vote'],
    sourceIdsByJurisdiction: {
      india: ['eci-how-to-vote', 'eci-evm-vvpat', 'eci-mcc'],
      us: ['usa-gov-how-to-vote', 'nass-can-i-vote'],
      brazil: ['tse-evm', 'tse-elections'],
      indonesia: ['kpu-info', 'kpu-schedule'],
      mexico: ['ine-casilla', 'ine-credencial']
    }
  },
  {
    id: 'counting-results',
    title: '7. Counting, results, and post-election follow-up',
    shortTitle: 'Results',
    timing: 'After polls close, during official counting, canvassing, recapitulation, or certification windows',
    summary:
      'Votes are secured, counted, audited or recapitulated under official procedures, and results are declared by the election authority. Voters should distinguish preliminary data, projections, and final official results.',
    keywords: [
      'counting',
      'results',
      'winner',
      'declaration',
      'evm counting',
      'vvpat slips',
      'strong room',
      'recount',
      'prep',
      'recapitulation',
      'rekapitulasi',
      'resultado'
    ],
    steps: [
      'Use official result portals or election offices for declared results.',
      'Understand that media projections or preliminary systems may differ before final declaration.',
      'Look for official explanations of counting, audit, recapitulation, canvass, or recount procedures when relevant.',
      'Keep civic follow-up nonpartisan: track promises, attend public meetings, and contact representatives.'
    ],
    india: [
      'For India, EVM/VVPAT materials and official counting procedures are governed by ECI instructions and manuals.'
    ],
    us: [
      'For the United States, certification, canvass, audits, and recount rules vary by state and local jurisdiction.'
    ],
    brazil: [
      'TSE materials identify voting, counting, result dissemination, and post-election activities as part of the electoral process.',
      'Use official TSE result channels rather than unofficial tallies for final outcomes.'
    ],
    indonesia: [
      'KPU election information pages describe vote counting at TPS and staged recapitulation through subdistrict, district/city, provincial, and national levels as applicable.',
      'Treat unofficial quick counts as different from official KPU recapitulation and determination.'
    ],
    mexico: [
      'INE PREP provides preliminary results from polling-station tally sheets, while official results and statistics are published through INE results systems.',
      'Distinguish PREP, quick counts, district counts, and final legal results.'
    ],
    commonMistakes: [
      'Treating early leads, exit polls, or preliminary feeds as official results.',
      'Sharing unverified fraud claims without evidence from official processes.',
      'Ignoring the difference between preliminary, recapitulated, certified, and litigated results.'
    ],
    sourceIds: ['eci-evm-vvpat', 'nass-can-i-vote', 'usa-gov-how-to-vote'],
    sourceIdsByJurisdiction: {
      india: ['eci-evm-vvpat'],
      us: ['nass-can-i-vote', 'usa-gov-how-to-vote'],
      brazil: ['tse-process', 'tse-elections'],
      indonesia: ['kpu-info', 'kpu-schedule', 'kpu-pilkada'],
      mexico: ['ine-prep', 'ine-results']
    }
  }
];

/** @type {Array<{term: string, plain: string, relatedStage: string}>} */
export const glossary = [
  {
    term: 'Electoral roll / voter list',
    plain: 'The official list of people allowed to vote in a constituency, precinct, municipality, or polling area.',
    relatedStage: 'eligibility-registration'
  },
  {
    term: 'Polling place / polling booth / casilla / TPS',
    plain: 'The official location where a voter casts a ballot or uses an approved voting device.',
    relatedStage: 'pre-poll-readiness'
  },
  {
    term: 'Model Code of Conduct (MCC)',
    plain:
      'India-specific election conduct guidance for parties and candidates during elections to support a level playing field.',
    relatedStage: 'campaign-mcc'
  },
  {
    term: 'Quiet or silence period',
    plain: 'A pre-poll window when campaign activity is restricted. Exact timing depends on the jurisdiction.',
    relatedStage: 'campaign-mcc'
  },
  {
    term: 'EVM / electronic ballot box',
    plain:
      'An official electronic voting device. India and Brazil use different systems and rules; always follow the local election authority.',
    relatedStage: 'polling-day'
  },
  {
    term: 'VVPAT',
    plain: 'Voter Verifiable Paper Audit Trail, used with Indian EVMs to increase transparency.',
    relatedStage: 'polling-day'
  },
  {
    term: 'Nomination / candidate registration',
    plain: 'The official step where a candidate or party files required papers to contest an election.',
    relatedStage: 'nomination-candidates'
  },
  {
    term: 'PREP',
    plain:
      'Mexico preliminary results program. It is preliminary and should not be confused with final official results.',
    relatedStage: 'counting-results'
  },
  {
    term: 'Recapitulation',
    plain: 'A staged aggregation and validation of results, used in jurisdictions such as Indonesia.',
    relatedStage: 'counting-results'
  },
  {
    term: 'Absentee / vote by mail',
    plain: 'A method of voting by mailed or returned ballot. US rules vary by state and deadline.',
    relatedStage: 'pre-poll-readiness'
  }
];

export const quickPrompts = [
  'I am a first-time voter. What should I do first?',
  'Explain the election timeline in simple steps.',
  'What should I carry on voting day?',
  'What are campaign rules and quiet periods?',
  'How do nominations or candidate registration work?',
  'How are EVMs, ballots, or polling stations used?',
  'How can I report a campaign-rule violation?',
  'Create a checklist for the week before voting.',
  'Compare India, Brazil, Indonesia, Mexico, and the US at a high level.'
];

/**
 * Gets source metadata by identifier.
 * @param {string} id Source identifier.
 * @returns {{id: string, title: string, url: string, jurisdiction: string, notes: string} | undefined}
 */
export function getSourceById(id) {
  return sources.find((source) => source.id === id);
}

/**
 * Gets jurisdiction metadata by identifier.
 * @param {string} id Jurisdiction identifier.
 * @returns {{id: string, label: string, shortLabel: string, authority: string, languageHint: string} | undefined}
 */
export function getJurisdictionById(id) {
  return jurisdictions.find((jurisdiction) => jurisdiction.id === id);
}
