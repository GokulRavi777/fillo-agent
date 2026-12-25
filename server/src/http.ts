// A small web server for the live crew. It keeps no student text, not even in its logs.
import { timingSafeEqual, createHash } from 'node:crypto';
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { pathToFileURL } from 'node:url';
import { crewGraph } from './crew-graph';
import { claudeWriter, type Writer } from './model';
import { CrewRequest } from './request';
import { crewTools } from './tools';

export interface Options { write: Writer; code: string; perMinute?: number; perDay?: number; now?: () => number }
const MAX_BYTES = 16_000;

async function body(req: IncomingMessage): Promise<string | null> {
  const parts: Buffer[] = [];
  let size = 0;
  for await (const p of req) {
    size += (p as Buffer).length;
    if (size > MAX_BYTES) return null;
    parts.push(p as Buffer);
  }
  return Buffer.concat(parts).toString('utf8');
}
const same = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

export async function crewServer({ write, code, perMinute = 30, perDay = 500, now = Date.now }: Options): Promise<Server> {
  if (code.length < 8) throw new Error('Set FILLO_CODE to a class code of at least 8 characters.');
  const { thinkingMove } = await crewTools();
  const graph = crewGraph(write, thinkingMove);
  // These counts live in memory. Also set a hard spending limit in the provider's console.
  const used = { minute: 0, day: 0, minuteAt: 0, dayAt: 0 };
  const allowed = () => {
    const m = Math.floor(now() / 60_000);
    const d = Math.floor(now() / 86_400_000);
    if (used.minuteAt !== m) Object.assign(used, { minuteAt: m, minute: 0 });
    if (used.dayAt !== d) Object.assign(used, { dayAt: d, day: 0 });
    if (used.minute >= perMinute || used.day >= perDay) return false;
    used.minute++;
    used.day++;
    return true;
  };
  return createServer(async (req, res) => {
    const send = (status: number, data: unknown) => res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(data));
    try {
      if (req.method === 'GET' && req.url === '/health') return void send(200, { ok: true });
      if (req.method !== 'POST' || req.url !== '/crew') return void send(404, { error: 'Not found' });
      // Counted before the code is checked, so guessing codes is limited too.
      if (!allowed()) return void send(429, { error: 'Limit reached' });
      if (!same(String(req.headers['x-fillo-code'] ?? ''), code)) return void send(401, { error: 'Wrong class code' });
      const text = await body(req);
      if (text === null) return void send(413, { error: 'Too long' });
      let json: unknown;
      try { json = JSON.parse(text); } catch { return void send(400, { error: 'Not valid' }); }
      const parsed = CrewRequest.safeParse(json);
      if (!parsed.success) return void send(400, { error: 'Not valid' });
      const { reply } = await graph.invoke({ request: parsed.data });
      send(200, reply);
    } catch {
      if (!res.headersSent) send(500, { error: 'Something went wrong' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 8787);
  // Only this computer can connect unless HOST is set.
  const host = process.env.HOST ?? '127.0.0.1';
  const server = await crewServer({ write: claudeWriter(), code: process.env.FILLO_CODE ?? '', perDay: Number(process.env.FILLO_PER_DAY ?? 500) });
  server.listen(port, host, () => console.log(`Live crew on http://${host}:${port}`));
}
