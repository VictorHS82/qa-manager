export type TestType = "MANUAL" | "AUTOMATED";
export type Priority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ExecutionStatus = "PENDING" | "PASS" | "FAIL" | "BLOCKED" | "RETEST";
export type RunStatus = "OPEN" | "IN_PROGRESS" | "COMPLETED";

export interface Project { id: number; name: string; description?: string; created_at: string; module_count: number; test_case_count: number }
export interface Module { id: number; project_id: number; name: string }
export interface TestCase { id: number; module_id: number; title: string; test_type: TestType; priority: Priority; preconditions?: string; steps: string; expected_result: string; created_at: string }
export interface Execution { id: number; test_run_id: number; test_case_id: number; status: ExecutionStatus; notes?: string; evidence_path?: string; executed_at?: string; test_case?: TestCase }
export interface TestRun { id: number; project_id: number; name: string; status: RunStatus; created_at: string }
export interface TestRunDetail extends TestRun { executions: Execution[] }
export interface DashboardSummary {
  total_projects: number; total_test_cases: number; total_test_runs: number;
  execution_counts: Record<ExecutionStatus, number>; approval_rate: number; progress: number;
  per_run: Array<{ run_id: number; name: string; status: string; total: number; executed: number; pass: number; fail: number; blocked: number; retest: number; pending: number }>;
}
