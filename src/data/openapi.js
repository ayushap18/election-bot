// @ts-check

import { APP_VERSION } from '../version.js';

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'BallotGuide API',
    version: APP_VERSION,
    description:
      'Accessible, nonpartisan election-process education API with PWA support, multi-agent final audit, and optional Google Gemini, Civic, Calendar, Sheets, Drive, Analytics, Maps, Firebase, BigQuery, Cloud Functions, and Cloud Run integrations.'
  },
  servers: [{ url: 'http://localhost:3000', description: 'Local development' }],
  tags: [
    { name: 'Health' },
    { name: 'Assistant' },
    { name: 'Knowledge' },
    { name: 'Google Services' },
    { name: 'Operations' }
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check and configured Google service flags',
        responses: { 200: { description: 'Service health payload' } }
      }
    },
    '/api/client-config': {
      get: {
        tags: ['Operations'],
        summary: 'Safe browser runtime configuration',
        description:
          'Returns public feature flags, optional GA4 measurement id, and privacy disclosures. It never returns server-side API keys.',
        responses: { 200: { description: 'Public client configuration' } }
      }
    },
    '/api/cache-stats': {
      get: {
        tags: ['Operations'],
        summary: 'Cache and API timing metrics',
        responses: { 200: { description: 'Cache hits, misses, hit rate, and route timing aggregates' } }
      }
    },
    '/api/knowledge': {
      get: {
        tags: ['Knowledge'],
        summary: 'Cacheable public election timeline, jurisdictions, glossary, and sources',
        responses: { 200: { description: 'Knowledge snapshot' } }
      }
    },
    '/api/assistant': {
      post: {
        tags: ['Assistant'],
        summary: 'Ask an election-process question',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['message'],
                properties: {
                  message: { type: 'string', maxLength: 1200, example: 'Explain voting day in simple steps.' },
                  persona: { type: 'string', example: 'first-time-voter' },
                  jurisdiction: { type: 'string', enum: ['india', 'us', 'brazil', 'indonesia', 'mexico', 'global'] },
                  electionDate: { type: 'string', format: 'date', example: '2026-05-04' }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: 'Grounded answer with cards, checklist, glossary, sources, calendar links, and warnings'
          },
          400: { description: 'Validation error' },
          429: { description: 'Rate limited' }
        }
      }
    },
    '/api/civic/elections': {
      get: {
        tags: ['Google Services'],
        summary: 'List supported Google Civic elections when configured',
        responses: { 200: { description: 'Google Civic elections or demo-mode guidance' } }
      }
    },
    '/api/civic/voter-info': {
      post: {
        tags: ['Google Services'],
        summary: 'Google Civic voterInfo lookup for supported US addresses when configured',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['address'],
                properties: {
                  address: { type: 'string', maxLength: 300, example: '123 Main St, Anytown, CA' },
                  electionId: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Google Civic voter info enriched with Maps search links, or demo-mode guidance' },
          400: { description: 'Validation error' },
          502: { description: 'Google Civic upstream error' }
        }
      }
    },
    '/api/calendar-links': {
      get: {
        tags: ['Google Services'],
        summary: 'Build no-auth Google Calendar planning links for an optional election date',
        parameters: [{ name: 'electionDate', in: 'query', schema: { type: 'string', format: 'date' } }],
        responses: { 200: { description: 'Calendar links' } }
      }
    },
    '/api/research-sheet': {
      get: {
        tags: ['Google Services'],
        summary: 'Optional Google Sheets research/config rows',
        responses: {
          200: { description: 'Sheet rows or demo-mode guidance' },
          502: { description: 'Google Sheets upstream error' }
        }
      }
    },
    '/api/google/drive-research': {
      get: {
        tags: ['Google Services'],
        summary: 'Optional Google Drive research folder listing',
        responses: {
          200: { description: 'Drive file listing or demo-mode guidance' },
          502: { description: 'Google Drive upstream error' }
        }
      }
    },
    '/api/google/status': {
      get: {
        tags: ['Google Services'],
        summary: 'Complete Google service registry and configured/demo status',
        responses: {
          200: { description: 'Implemented Google services, configuration status, evidence paths, and privacy notes' }
        }
      }
    },
    '/api/google/firebase-config': {
      get: {
        tags: ['Google Services'],
        summary: 'Browser-safe Firebase config and Firestore metadata',
        responses: { 200: { description: 'Public Firebase config fields only; never service-account secrets' } }
      }
    },
    '/api/google/bigquery/schema': {
      get: {
        tags: ['Google Services'],
        summary: 'BigQuery aggregate metrics schema',
        responses: { 200: { description: 'Privacy-preserving schema that excludes raw questions and addresses' } }
      }
    },
    '/api/google/bigquery/export': {
      post: {
        tags: ['Google Services'],
        summary: 'Demo or protected live BigQuery aggregate metrics export',
        description:
          'Returns a demo request when credentials are absent. Live export requires an admin token and Google Cloud credentials.',
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  events: { type: 'array', items: { type: 'object' }, maxItems: 100 }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Demo payload or exported row count' },
          403: { description: 'Admin token required for live export' },
          502: { description: 'BigQuery upstream error' }
        }
      }
    },
    '/api/google/cloud-functions': {
      get: {
        tags: ['Google Services'],
        summary: 'Google Cloud Functions Gen 2 deployment spec',
        responses: { 200: { description: 'Function name, runtime, entry point, and deployment command' } }
      }
    },
    '/api/google/cloud-readiness': {
      get: {
        tags: ['Google Services'],
        summary: 'Combined Google Cloud readiness payload',
        responses: {
          200: { description: 'Google service registry, BigQuery schema, Firebase config, and Cloud Functions spec' }
        }
      }
    },
    '/api/audit/final': {
      get: {
        tags: ['Operations'],
        summary: 'Deterministic multi-agent final readiness audit',
        responses: { 200: { description: 'Local readiness score and agent-level findings' } }
      }
    },
    '/api/openapi': {
      get: {
        tags: ['Operations'],
        summary: 'OpenAPI 3.0 JSON specification',
        responses: { 200: { description: 'OpenAPI document' } }
      }
    }
  },
  components: {
    securitySchemes: {
      ServerSideGoogleKeys: {
        type: 'apiKey',
        in: 'header',
        name: 'Not sent by clients; Google keys remain server-side in environment variables.'
      }
    }
  }
};
