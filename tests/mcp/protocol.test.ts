import { describe, it, expect } from 'vitest';
import { spawn } from 'child_process';
import { resolve } from 'path';

const SERVER_PATH = resolve(__dirname, '../../dist/index.js');

interface JsonRpcResponse {
  jsonrpc: string;
  id: number;
  result?: unknown;
  error?: { code: number; message: string };
}

interface Tool {
  name: string;
  description: string;
  inputSchema: unknown;
  annotations?: {
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
    idempotentHint?: boolean;
    openWorldHint?: boolean;
  };
}

/**
 * Send a JSON-RPC message to the MCP server process and collect the response.
 * The MCP SDK may emit multiple newline-delimited JSON objects on stdout;
 * we collect lines until we find one that contains our request id.
 */
function sendMcpRequest(
  request: Record<string, unknown>,
  timeoutMs = 8000,
  env: NodeJS.ProcessEnv = {}
): Promise<JsonRpcResponse> {
  return new Promise((resolve, reject) => {
    const proc = spawn('node', [SERVER_PATH], {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { ...process.env, ...env },
    });

    let stdout = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      proc.kill();
      reject(new Error(`MCP request timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    proc.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
      // Try to parse each newline-delimited line
      const lines = stdout.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const parsed = JSON.parse(trimmed) as JsonRpcResponse;
          if (parsed.id === request.id) {
            clearTimeout(timer);
            proc.kill();
            resolve(parsed);
            return;
          }
        } catch {
          // Not valid JSON yet, keep collecting
        }
      }
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });

    proc.on('close', (code) => {
      if (!timedOut) {
        clearTimeout(timer);
        // Try one last parse of everything we got
        const lines = stdout.split('\n');
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          try {
            const parsed = JSON.parse(trimmed) as JsonRpcResponse;
            if (parsed.id === request.id) {
              resolve(parsed);
              return;
            }
          } catch {
            // ignore
          }
        }
        reject(new Error(`Process exited with code ${code} before response. stdout: ${stdout.slice(0, 500)}`));
      }
    });

    // Write request then close stdin to signal EOF (server reads line by line)
    proc.stdin.write(JSON.stringify(request) + '\n');
    proc.stdin.end();
  });
}

// ── tools/list ────────────────────────────────────────────────────────────────

describe('MCP protocol: tools/list', () => {
  it('responds with valid JSON-RPC structure', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'full' });

    expect(response.jsonrpc).toBe('2.0');
    expect(response.id).toBe(1);
    expect(response.result).toBeDefined();
  });

  it('result.tools is an array', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'full' });

    const result = response.result as { tools: Tool[] };
    expect(Array.isArray(result.tools)).toBe(true);
  });

  it('returns exactly 100 tools in full mode', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'full' });

    const result = response.result as { tools: Tool[] };
    expect(result.tools).toHaveLength(100);
  });

  it('marks every tool read-only and idempotent', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 41,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'full' });

    const result = response.result as { tools: Tool[] };
    expect(result.tools.length).toBeGreaterThan(0);
    for (const tool of result.tools) {
      expect(tool.annotations?.readOnlyHint, tool.name).toBe(true);
      expect(tool.annotations?.idempotentHint, tool.name).toBe(true);
      expect(tool.annotations?.destructiveHint, tool.name).toBe(false);
      expect(tool.annotations?.openWorldHint, tool.name).toBe(true);
    }
  });

  it('rejects a call that is missing a required argument', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 42,
      method: 'tools/call',
      params: { name: 'get_connections', arguments: {} },
    });

    const result = response.result as { isError?: boolean; content: Array<{ text: string }> };
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('from is required');
  });

  it('each tool has name, description, inputSchema', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'full' });

    const result = response.result as { tools: Tool[] };
    for (const tool of result.tools) {
      expect(typeof tool.name).toBe('string');
      expect(tool.name.length).toBeGreaterThan(0);
      expect(typeof tool.description).toBe('string');
      expect(tool.description.length).toBeGreaterThan(0);
      expect(tool.inputSchema).toBeDefined();
    }
  });

  it('contains expected transport tools', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 5,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'full' });

    const result = response.result as { tools: Tool[] };
    const names = result.tools.map((t) => t.name);
    expect(names).toContain('search_stations');
    expect(names).toContain('get_connections');
    expect(names).toContain('get_departures');
    expect(names).toContain('get_arrivals');
    expect(names).toContain('get_nearby_stations');
  });

  it('contains expected weather tools', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 6,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'full' });

    const result = response.result as { tools: Tool[] };
    const names = result.tools.map((t) => t.name);
    expect(names).toContain('get_weather');
    expect(names).toContain('list_weather_stations');
    expect(names).toContain('get_weather_history');
    expect(names).toContain('get_water_level');
    expect(names).toContain('list_hydro_stations');
    expect(names).toContain('get_water_history');
  });

  it('contains expected geodata tools', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 7,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'full' });

    const result = response.result as { tools: Tool[] };
    const names = result.tools.map((t) => t.name);
    expect(names).toContain('geocode');
    expect(names).toContain('reverse_geocode');
    expect(names).toContain('search_places');
    expect(names).toContain('get_solar_potential');
    expect(names).toContain('identify_location');
    expect(names).toContain('get_municipality');
  });

  it('contains expected companies tools', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 8,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'full' });

    const result = response.result as { tools: Tool[] };
    const names = result.tools.map((t) => t.name);
    expect(names).toContain('search_companies');
    expect(names).toContain('get_company');
    expect(names).toContain('search_companies_by_locality');
    expect(names).toContain('list_cantons');
    expect(names).toContain('list_legal_forms');
    expect(names).toContain('search_buildings');
    expect(names).toContain('search_opendata');
    expect(names).toContain('get_opendata_dataset');
    expect(names).toContain('list_opendata_resources');
    expect(names).toContain('list_ogd_stations');
    expect(names).toContain('get_ogd_recent');
    expect(names).toContain('get_ogd_history');
    expect(names).toContain('search_map_layers');
    expect(names).toContain('identify_map_layer');
    expect(names).toContain('find_map_features');
    expect(names).toContain('get_station_passengers');
    expect(names).toContain('get_station_punctuality');
    expect(names).toContain('get_station_accessibility');
    const platformTool = result.tools.find((t) => t.name === 'get_station_accessibility');
    expect(platformTool?.description).toContain('no track crossing required');
    expect(platformTool?.description).toContain('does not establish step-free or wheelchair accessibility');
    expect(names).toContain('get_building');
    expect(names).toContain('buildings_near');
  });
});

// ── tools/call (local/no-network tools) ──────────────────────────────────────

describe('MCP protocol: tools/call', () => {
  it('list_cantons returns content array with text', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: {
        name: 'list_cantons',
        arguments: {},
      },
    });

    expect(response.result).toBeDefined();
    const result = response.result as { content: Array<{ type: string; text: string }> };
    expect(Array.isArray(result.content)).toBe(true);
    expect(result.content[0].type).toBe('text');
    expect(typeof result.content[0].text).toBe('string');
  });

  it('list_cantons returns 26 cantons in JSON text', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 11,
      method: 'tools/call',
      params: {
        name: 'list_cantons',
        arguments: {},
      },
    });

    const result = response.result as { content: Array<{ type: string; text: string }> };
    const cantons = JSON.parse(result.content[0].text);
    expect(Array.isArray(cantons)).toBe(true);
    expect(cantons).toHaveLength(26);
  });

  it('search_companies no longer documents the invented 0106 legal-form code', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 12,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'full' });

    const result = response.result as { tools: Tool[] };
    const tool = result.tools.find((t) => t.name === 'search_companies');
    expect(tool).toBeDefined();
    expect(JSON.stringify(tool?.inputSchema)).not.toContain('0106');
  });

  it('unknown tool returns isError:true response', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 20,
      method: 'tools/call',
      params: {
        name: 'this_tool_does_not_exist',
        arguments: {},
      },
    });

    // MCP SDK returns the error in result.isError
    expect(response.result).toBeDefined();
    const result = response.result as { isError?: boolean; content: Array<{ type: string; text: string }> };
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('Error');
  });

  it('defaults to search mode: meta-tools plus the pinned everyday tools', async () => {
    const response = await sendMcpRequest({ jsonrpc: '2.0', id: 31, method: 'tools/list' });
    const result = response.result as { tools: Tool[] };
    expect(result.tools.map((t) => t.name)).toEqual([
      'swiss_search_tools',
      'swiss_call_tool',
      'swiss_list_modules',
      'get_connections',
      'get_departures',
    ]);
    const search = result.tools.find((t) => t.name === 'swiss_search_tools');
    expect(search?.description).toContain('Modules: transport, weather');
  });

  it('tells the model how to find the other tools in the initialize instructions', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 32,
      method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '0' } },
    });
    const result = response.result as { instructions?: string };
    expect(result.instructions).toContain('swiss_search_tools');
    expect(result.instructions).toContain('100 read-only tools');
    for (const mod of ['transport', 'avalanche', 'gwr', 'sbbdata']) {
      expect(result.instructions).toContain(`- ${mod}:`);
    }
  });

  it('still serves a tool called directly by name in search mode', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 33,
      method: 'tools/call',
      params: { name: 'list_cantons', arguments: {} },
    });
    const result = response.result as { isError?: boolean; content: Array<{ text: string }> };
    expect(result.isError).toBeFalsy();
    expect(result.content[0].text).toContain('VD');
  });

  it('lists every tool directly when modules are chosen', async () => {
    const response = await new Promise<JsonRpcResponse>((resolve, reject) => {
      const proc = spawn('node', [SERVER_PATH, '--modules', 'holidays'], { stdio: ['pipe', 'pipe', 'pipe'] });
      let out = '';
      const timer = setTimeout(() => { proc.kill(); reject(new Error('timeout')); }, 8000);
      proc.stdout.on('data', (chunk: Buffer) => {
        out += chunk.toString();
        for (const line of out.split('\n')) {
          try {
            const parsed = JSON.parse(line) as JsonRpcResponse;
            if (parsed.id === 34) { clearTimeout(timer); proc.kill(); resolve(parsed); return; }
          } catch { /* partial line */ }
        }
      });
      proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 34, method: 'tools/list' }) + '\n');
    });
    const result = response.result as { tools: Tool[] };
    expect(result.tools.map((t) => t.name).sort()).toEqual(
      ['get_public_holidays', 'get_school_holidays', 'is_holiday_today']
    );
  });

  it('search mode with no pins lists only the search, call, and module tools', async () => {
    const response = await sendMcpRequest({
      jsonrpc: '2.0',
      id: 30,
      method: 'tools/list',
    }, 8000, { MCP_SWISS_MODE: 'discovery', MCP_SWISS_PIN: 'none' });

    const result = response.result as { tools: Tool[] };
    expect(result.tools.map((t) => t.name)).toEqual([
      'swiss_search_tools',
      'swiss_call_tool',
      'swiss_list_modules',
    ]);
    const call = result.tools.find((t) => t.name === 'swiss_call_tool');
    expect(call?.annotations?.readOnlyHint).toBe(true);
    const search = result.tools.find((t) => t.name === 'swiss_search_tools');
    expect(search?.annotations?.readOnlyHint).toBe(true);
  });
});
