import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { teacherServer } from './teacher-server';

// Standard output belongs to MCP, so nothing else may be printed there.
await teacherServer().connect(new StdioServerTransport());
