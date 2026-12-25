// Connects the graph to the practice MCP server and turns its tools into LangChain tools.
// The teacher server is never connected here: it can show answers.
import type { StructuredToolInterface } from '@langchain/core/tools';
import { loadMcpTools } from '@langchain/mcp-adapters';
import { Client } from '@modelcontextprotocol/client';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { practiceServer } from './mcp/practice-server';

export async function crewTools(): Promise<{ thinkingMove: StructuredToolInterface }> {
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'fillo-crew', version: '1.0.0' });
  await practiceServer().connect(a);
  await client.connect(b);
  const tools = await loadMcpTools('fillo-practice', client);
  const thinkingMove = tools.find((t) => t.name === 'thinking_move');
  if (!thinkingMove) throw new Error('The practice server has no thinking_move tool.');
  return { thinkingMove: thinkingMove };
}
