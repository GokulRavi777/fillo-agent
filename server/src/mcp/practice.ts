import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { practiceServer } from './practice-server';

// Standard output belongs to MCP, so nothing else may be printed there.
await practiceServer().connect(new StdioServerTransport());
