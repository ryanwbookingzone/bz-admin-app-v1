#!/usr/bin/env node
import { createServer } from 'node:http';
import path from 'node:path';
import { promises as fs } from 'node:fs';
import { JSONRPCServerAndClient, JSONRPCServer, JSONRPCClient } from 'json-rpc-2.0';

// Simple, dependency-light MCP-style JSON-RPC server exposing:
// - fs.readFile
// - fs.writeFile
// - fs.listDir
// - http.fetch (GET)
//
// This is intentionally minimal so it runs easily in most environments.

type ReadFileParams = { filePath: string; encoding?: BufferEncoding };
type WriteFileParams = { filePath: string; contents: string; encoding?: BufferEncoding };
type ListDirParams = { dirPath: string };
type FetchParams = { url: string; headers?: Record<string, string> };

const projectRoot = process.cwd();

const resolveInsideProject = (p: string): string => {
  const abs = path.isAbsolute(p) ? p : path.join(projectRoot, p);
  const normalized = path.normalize(abs);
  if (!normalized.startsWith(projectRoot)) {
    throw new Error('Path escapes project root');
  }
  return normalized;
};

const server = new JSONRPCServer();

server.addMethod('fs.readFile', async ({ filePath, encoding }: ReadFileParams) => {
  const abs = resolveInsideProject(filePath);
  const data = await fs.readFile(abs, encoding ?? 'utf-8');
  return { path: path.relative(projectRoot, abs), data };
});

server.addMethod('fs.writeFile', async ({ filePath, contents, encoding }: WriteFileParams) => {
  const abs = resolveInsideProject(filePath);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, contents, { encoding: encoding ?? 'utf-8' });
  return { path: path.relative(projectRoot, abs), ok: true };
});

server.addMethod('fs.listDir', async ({ dirPath }: ListDirParams) => {
  const abs = resolveInsideProject(dirPath);
  const entries = await fs.readdir(abs, { withFileTypes: true });
  return entries.map((e) => ({
    name: e.name,
    isFile: e.isFile(),
    isDirectory: e.isDirectory()
  }));
});

server.addMethod('http.fetch', async ({ url, headers }: FetchParams) => {
  const res = await fetch(url, { headers });
  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json') ? await res.json() : await res.text();
  return {
    ok: res.ok,
    status: res.status,
    statusText: res.statusText,
    headers: Object.fromEntries(res.headers.entries()),
    body
  };
});

const jsonRpcClient = new JSONRPCClient(async (jsonRPCRequest) => {
  // This server does not call out; client is only here to satisfy types.
  return Promise.resolve();
});

const serverAndClient = new JSONRPCServerAndClient(server, jsonRpcClient);

const port = Number(process.env.MCP_PORT || 7332);
const httpServer = createServer((req, res) => {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end('Method Not Allowed');
    return;
  }
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
  });
  req.on('end', async () => {
    try {
      const json = JSON.parse(body);
      const response = await serverAndClient.receiveAndSend(json);
      if (!response) {
        res.statusCode = 204;
        res.end();
        return;
      }
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(response));
    } catch (err: any) {
      res.statusCode = 500;
      res.end(JSON.stringify({ error: err?.message || 'Server error' }));
    }
  });
});

httpServer.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`MCP server (JSON-RPC over HTTP) listening on http://localhost:${port}`);
});


