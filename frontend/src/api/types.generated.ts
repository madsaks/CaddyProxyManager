export type components = {
  schemas: {
    Status: { uptime?: string; version?: string };
    Site: { id?: string; hosts?: string[]; tlsEnabled?: boolean };
    Route: { id?: string; match?: Record<string, unknown> };
    Certificate: { subject?: string; expires?: string };
    LogEntry: { timestamp?: string; level?: string; message?: string };
    ConfigPayload: { mode?: string; content?: string };
    ValidateResult: { valid?: boolean; errors?: string[] };
    ConfigApplyPayload: { mode?: string; content?: string; message?: string };
    ApplyResult: { success?: boolean; details?: string };
    ProxmoxItem: { type?: string; vmid?: number; node?: string };
    ProxmoxImport: { selections?: components["schemas"]["ProxmoxItem"][] };
    ImportResult: { added?: number; skipped?: number };
    AssistantRequest: { messages?: Record<string, unknown>[] };
    AssistantResponse: { reply?: string };
  };
};

export type paths = {
  "/status": {
    get: {
      responses: { 200: { content: { "application/json": components["schemas"]["Status"] } } };
    };
  };
  "/sites": {
    get: {
      responses: { 200: { content: { "application/json": components["schemas"]["Site"][] } } };
    };
  };
  "/routes": {
    get: {
      responses: { 200: { content: { "application/json": components["schemas"]["Route"][] } } };
    };
  };
  "/certs": {
    get: {
      responses: { 200: { content: { "application/json": components["schemas"]["Certificate"][] } } };
    };
  };
  "/config/validate": {
    post: {
      requestBody: { content: { "application/json": components["schemas"]["ConfigPayload"] } };
      responses: { 200: { content: { "application/json": components["schemas"]["ValidateResult"] } } };
    };
  };
  "/config/apply": {
    post: {
      requestBody: { content: { "application/json": components["schemas"]["ConfigApplyPayload"] } };
      responses: { 200: { content: { "application/json": components["schemas"]["ApplyResult"] } } };
    };
  };
  "/logs": {
    get: {
      parameters?: { query?: { range?: string } };
      responses: { 200: { content: { "application/json": components["schemas"]["LogEntry"][] } } };
    };
  };
  "/logs/stream": {
    get: {
      responses: { 200: { content: { "text/event-stream": components["schemas"]["LogEntry"] } } };
    };
  };
  "/proxmox/inventory": {
    get: {
      responses: { 200: { content: { "application/json": components["schemas"]["ProxmoxItem"][] } } };
    };
  };
  "/instances/import": {
    post: {
      requestBody: { content: { "application/json": components["schemas"]["ProxmoxImport"] } };
      responses: { 200: { content: { "application/json": components["schemas"]["ImportResult"] } } };
    };
  };
  "/assistant/chat": {
    post: {
      requestBody: { content: { "application/json": components["schemas"]["AssistantRequest"] } };
      responses: { 200: { content: { "application/json": components["schemas"]["AssistantResponse"] } } };
    };
  };
};
