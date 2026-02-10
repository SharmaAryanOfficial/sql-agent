// Mirrors your Pydantic schemas (simplified for TS)
export interface AgentQueryRequest {
  query: string;
  connection_id?: number | null;
}

export interface AgentQueryResponse {
  success: boolean;
  intent?: string | null;
  generated_sql?: string | null;
  results?: Record<string, any>[] | null;
  result_count?: number | null;
  execution_time?: number | null;
  message: string;
  error?: string | null;
}

export interface QueryHistoryItem {
  id: number;
  natural_language_query: string;
  generated_sql?: string | null;
  intent?: string | null;
  success: boolean;
  error_message?: string | null;
  execution_time?: number | null;
  result_count?: number | null;
  created_at: string;
}

export interface QueryHistoryResponse {
  total: number;
  queries: QueryHistoryItem[];
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  primary_key: boolean;
  foreign_key?: string | null;
  default?: any;
}

export interface TableSchema {
  table_name: string;
  columns: ColumnInfo[];
  row_count?: number | null;
}

export interface TableListResponse {
  tables: string[];
  total: number;
}

export interface SchemaResponse {
  table: TableSchema;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface UserResponse {
  id: number;
  email: string;
  username: string;
  is_active: boolean;
  created_at: string;
}
