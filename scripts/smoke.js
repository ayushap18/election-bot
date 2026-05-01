import { createServer } from '../src/server.js';

const server = createServer();
server.listen(0, '127.0.0.1', async () => {
  const { address, port } = server.address();
  const base = `http://${address}:${port}`;
  try {
    const health = await fetch(`${base}/api/health`).then((res) => res.json());
    const answer = await fetch(`${base}/api/assistant`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        message: 'Explain the election process timeline in simple steps.',
        persona: 'first-time-voter',
        jurisdiction: 'india'
      })
    }).then((res) => res.json());
    console.log(JSON.stringify({ health, sampleAnswerMode: answer.mode, cards: answer.cards.length }, null, 2));
  } finally {
    server.close();
  }
});
