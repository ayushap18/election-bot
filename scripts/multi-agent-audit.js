import { resolve } from 'node:path';
import { writeFileSync, mkdirSync } from 'node:fs';
import { runFinalMultiAgentAudit } from '../src/agents/reviewAgents.js';

const projectRoot = resolve(new URL('..', import.meta.url).pathname);
const audit = runFinalMultiAgentAudit({ projectRoot });
mkdirSync(resolve(projectRoot, 'docs'), { recursive: true });
writeFileSync(resolve(projectRoot, 'docs/final-multi-agent-audit.json'), `${JSON.stringify(audit, null, 2)}\n`);
console.log(JSON.stringify(audit, null, 2));
if (!audit.passed) process.exit(1);
