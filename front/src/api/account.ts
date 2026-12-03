import type { Course } from "../types.ts";
import { isCourse } from "../w02/api.ts";
import { apiRequest, errorMessage, isObject } from "./http.ts";

export type User = { id: number; name: string; email: string; is_admin: boolean };
export type Entry = { id: number; status: "pending" | "approved" | "rejected"; course: Course };

export class AccountError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function accountRequest(url: string, init?: RequestInit) {
  const response = await apiRequest(url, init);
  if (!response.ok) throw new AccountError(response.status, await errorMessage(response, "操作できませんでした"));
  return response;
}

function isUser(value: unknown): value is User {
  return isObject(value) && typeof value.id === "number" && typeof value.name === "string" && typeof value.email === "string"
    && typeof value.is_admin === "boolean";
}

function isEntry(value: unknown): value is Entry {
  return isObject(value) && typeof value.id === "number" && isCourse(value.course) &&
    (value.status === "pending" || value.status === "approved" || value.status === "rejected");
}

async function readUser(response: Response): Promise<User> {
  const value: unknown = await response.json();
  if (isUser(value)) return value;
  throw new Error("アカウントのデータに不備があります");
}

export async function getUser(signal?: AbortSignal) {
  return readUser(await accountRequest("/api/user", { signal }));
}

export async function login(email: string, password: string) {
  return readUser(await accountRequest("/api/login", { method: "POST", body: JSON.stringify({ email, password }) }));
}

export async function logout() {
  await accountRequest("/api/logout", { method: "POST" });
}

export async function getEntries(signal?: AbortSignal): Promise<Entry[]> {
  const response = await accountRequest("/api/me/entries", { signal });
  const value: unknown = await response.json();
  if (isObject(value) && Array.isArray(value.data) && value.data.every(isEntry)) return value.data;
  throw new Error("時間割のデータに不備があります");
}

export async function addEntry(courseId: number): Promise<Entry> {
  const response = await accountRequest("/api/me/entries", {
    method: "POST", body: JSON.stringify({ course_id: courseId }),
  });
  const value: unknown = await response.json();
  if (isObject(value) && isEntry(value.data)) return value.data;
  throw new Error("時間割のデータに不備があります");
}

export async function removeEntry(id: number) {
  await accountRequest(`/api/me/entries/${id}`, { method: "DELETE" });
}
