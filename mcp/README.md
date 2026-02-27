MCP quick start (local JSON-RPC over HTTP)

1) Install dependencies:

```bash
npm install --save-dev json-rpc-2.0
```

2) Start the server:

```bash
npm run mcp:project-tools
```

This starts a JSON-RPC server on http://localhost:7332 exposing:
- fs.readFile { filePath, encoding? }
- fs.writeFile { filePath, contents, encoding? }
- fs.listDir { dirPath }
- http.fetch { url, headers? }

Notes
- Paths are sandboxed to the project root.
- Configure your MCP-capable client (e.g., Cursor or Claude Desktop) to send JSON-RPC POST requests to http://localhost:7332.
- Set MCP_PORT to override the default port.


