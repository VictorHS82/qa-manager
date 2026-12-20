const API = "/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, options);
  if (!response.ok) {
    const body = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(body.detail || "Request failed");
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export const api = {
  projects: {
    list: () => request<any[]>("/projects"),
    create: (body: { name: string; description?: string }) => request<any>("/projects", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  },
  modules: {
    list: (projectId: number) => request<any[]>(`/projects/${projectId}/modules`),
    create: (projectId: number, name: string) => request<any>(`/projects/${projectId}/modules`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) }),
  },
  testCases: {
    list: (projectId?: number) => request<any[]>(`/test-cases${projectId ? `?project_id=${projectId}` : ""}`),
    create: (body: any) => request<any>("/test-cases", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  },
  testRuns: {
    list: (projectId?: number) => request<any[]>(`/test-runs${projectId ? `?project_id=${projectId}` : ""}`),
    create: (body: { project_id: number; name: string; test_case_ids: number[] }) => request<any>("/test-runs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    get: (id: number) => request<any>(`/test-runs/${id}`),
  },
  executions: {
    update: (id: number, body: { status: string; notes?: string }) => request<any>(`/executions/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    upload: async (id: number, file: File) => {
      const form = new FormData();
      form.append("file", file);
      return request<any>(`/executions/${id}/evidence`, { method: "POST", body: form });
    },
  },
  dashboard: () => request<any>("/dashboard/summary"),
};
