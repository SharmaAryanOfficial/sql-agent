// src/api.ts
import type {
  AgentQueryRequest,
  AgentQueryResponse,
  QueryHistoryResponse,
  TableListResponse,
  SchemaResponse,
  Token,
  UserResponse,
} from "./types";
import { authHeader } from "./auth";

const USE_MOCK = (import.meta.env.VITE_USE_MOCK ?? "true") === "true";
const API_BASE = (import.meta.env.VITE_API_BASE ?? "http://localhost:8000").replace(/\/$/, "");

async function realFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(API_BASE + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options && (options as any).headers),
      ...authHeader(),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    let body;
    try { body = JSON.parse(text); } catch { body = { detail: text || res.statusText }; }
    throw { status: res.status, body };
  }
  return res.json();
}

/* ------------------ API functions (switch to mock when USE_MOCK) ------------------ */

export async function postAgentQuery(payload: AgentQueryRequest): Promise<AgentQueryResponse> {
  if (USE_MOCK) return mockQuery(payload);
  return realFetch<AgentQueryResponse>("/agent/query", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getHistory(): Promise<QueryHistoryResponse> {
  if (USE_MOCK) return mockHistory();
  return realFetch<QueryHistoryResponse>("/agent/history?limit=50&offset=0&success_only=false");
}

export async function getTables(): Promise<TableListResponse> {
  if (USE_MOCK) return mockTables();
  return realFetch<TableListResponse>("/db/tables");
}

export async function getTableSchema(tableName: string): Promise<SchemaResponse> {
  if (USE_MOCK) return mockTableSchema(tableName);
  return realFetch<SchemaResponse>(`/db/schema/${encodeURIComponent(tableName)}`);
}

export async function postLogin(email: string, password: string): Promise<Token> {
  if (USE_MOCK) return mockLogin(email, password);
  return realFetch<Token>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

/** Register a new user */
export async function postRegister(email: string, username: string, password: string): Promise<UserResponse> {
  if (USE_MOCK) return mockRegister(email, username, password);
  return realFetch<UserResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, username, password }),
  });
}

export async function getMe(): Promise<UserResponse> {
  if (USE_MOCK) return mockUser();
  return realFetch<UserResponse>("/auth/me");
}

/* ------------------ MOCK IMPLEMENTATIONS ------------------ */

function delay(ms = 500) {
  return new Promise((r) => setTimeout(r, ms));
}

async function mockQuery(body: AgentQueryRequest): Promise<AgentQueryResponse> {
  await delay(700);
  if (body.query.toLowerCase().includes("tables") || body.query.toLowerCase().includes("schema")) {
    return {
      success: true,
      intent: "SCHEMA_INFO",
      message: "Returned schema info",
      results: [{ tables: ["users", "orders", "products"] }],
      result_count: 3,
      execution_time: 0.45,
    };
  }

  return {
    success: true,
    intent: "GENERAL",
    generated_sql: "SELECT id, name FROM users LIMIT 5;",
    results: [
      { id: 1, name: "Alice", created_at: "2024-11-01" },
      { id: 2, name: "Bob", created_at: "2024-11-09" },
    ],
    result_count: 2,
    execution_time: 0.72,
    message: "Query executed successfully",
  };
}

async function mockHistory(): Promise<QueryHistoryResponse> {
  await delay(200);
  return {
    total: 2,
    queries: [
      {
        id: 101,
        natural_language_query: "Show me users created in last 7 days",
        generated_sql: "SELECT * FROM users WHERE created_at > now() - interval '7 days'",
        intent: "GENERAL",
        success: true,
        error_message: null,
        execution_time: 0.43,
        result_count: 3,
        created_at: new Date().toISOString(),
      },
      {
        id: 100,
        natural_language_query: "List tables",
        generated_sql: null,
        intent: "SCHEMA_INFO",
        success: true,
        error_message: null,
        execution_time: 0.12,
        result_count: 3,
        created_at: new Date().toISOString(),
      },
    ],
  };
}

async function mockTables(): Promise<TableListResponse> {
  await delay(200);
  return { tables: ["users", "orders", "products"], total: 3 };
}

async function mockTableSchema(tableName: string): Promise<SchemaResponse> {
  await delay(250);
  const data: Record<string, SchemaResponse> = {
    users: {
      table: {
        table_name: "users",
        columns: [
          { name: "id", type: "integer", nullable: false, primary_key: true },
          { name: "name", type: "text", nullable: false, primary_key: false },
          { name: "email", type: "text", nullable: true, primary_key: false },
        ],
        row_count: 120,
      },
    },
    orders: {
      table: {
        table_name: "orders",
        columns: [
          { name: "id", type: "integer", nullable: false, primary_key: true },
          { name: "user_id", type: "integer", nullable: false, primary_key: false, foreign_key: "users.id" },
          { name: "amount", type: "numeric", nullable: false, primary_key: false },
        ],
        row_count: 560,
      },
    },
  };
  return data[tableName] ?? {
    table: { table_name: tableName, columns: [], row_count: 0 },
  };
}

async function mockLogin(_email: string, _password: string): Promise<Token> {
  await delay(400);
  
  return { access_token: "mock-token-123", token_type: "bearer" };
}

async function mockRegister(email: string, username: string, _password: string): Promise<UserResponse> {
  await delay(450);
  
  return {
    id: Math.floor(Math.random() * 1000) + 10,
    email,
    username,
    is_active: true,
    created_at: new Date().toISOString(),
  };
}

async function mockUser(): Promise<UserResponse> {
  await delay(100);
  return {
    id: 1,
    email: "demo@local",
    username: "demo",
    is_active: true,
    created_at: new Date().toISOString(),
  };
}
