# Fillo Agent server (optional)

The app works without this. It adds two things for people aged 14 and over and for teachers: a live AI crew, and MCP tools.

## The live crew
A [LangGraph](https://docs.langchain.com/oss/javascript/langgraph/overview) graph in `src/crew-graph.ts`:

1. **Screen:** stops if the words suggest distress. No AI is called.
2. **Coach:** finds what is missing in the explanation (a fact, a link, a limit or a check) and asks the practice MCP server which kind of question helps.
3. **Write:** Claude writes one line, through Anthropic's official SDK.
4. **Check:** the same Guard as in the app. A refused line is tried once more, then replaced by the prepared line.

LangChain's own Claude class is not used, because frameworks can send settings that the newest models refuse. LangChain still provides the tools, through its MCP adapter.

### Run it on this computer
You need an Anthropic Console account with credit. Set a spending limit there first. Never put a key in a file here, in the app or in a chat.

```
npm install
ant auth login        # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```
Set `FILLO_CODE` to a class code of at least 8 characters, then `npm start`.

| Setting | Meaning | Default |
|---|---|---|
| `FILLO_CODE` | Class code a grown-up types in the app. Required | none |
| `FILLO_PER_DAY` | Most requests in a day | 500 |
| `FILLO_MODEL` | Claude model | `claude-opus-5-6` |
| `PORT`, `HOST` | Where it listens | 8787, this computer only |

A phone needs an `https` address, so real use means hosting this on a service. The limits are kept in memory and restart with the server.

### Privacy
The app sends the results on the board, a prepared crew line and the student's current words. It never sends the personal model, past answers or a player. This server stores and logs none of it, and LangChain's tracing is forced off. The AI provider may keep requests for a limited time. Claude Opus 5.6 needs 30-day retention.

### Cost
A line uses roughly 700 tokens in and 300 out, which is an estimate and has not been measured. At $4 and $20 per million tokens that is about $0.009 a line, or 10 US cents for a mission of 12 lines. The worst case, with a retry and the longest reply, is about $0.09 a line. 500 requests a day would cost about $4.50, or about $45 at worst.

## MCP servers
| Server | For | Tools |
|---|---|---|
| `fillo-practice` | Students and the live crew. Never returns an answer | `practice_question`, `check_practice_answer`, `thinking_move` |
| `fillo-teacher` | Teachers and parents. **Shows answers** | `run_village_plan`, `make_worksheet`, `compare_explanations`, `check_crew_line`, and the prompt `plan_lesson` |

They work with any MCP app, such as Claude Desktop, and need no key of their own. Add this to its MCP settings, with your own folder:

```json
{
  "mcpServers": {
    "fillo-teacher": { "command": "npx", "args": ["--prefix", "D:/ConstructED_2026/server", "tsx", "D:/ConstructED_2026/server/src/mcp/teacher.ts"] }
  }
}
```
Do not paste students' names or personal details into an AI app.

## Test
`npm test`. The tests use a stand-in for Claude, so they need no key and cost nothing. The live crew has **not** been tried with the real Claude service yet.
