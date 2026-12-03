import type { Course } from "../w01/timetable.ts";
import type { FetchFn } from "./fake-api.ts";

export type LoadResult =
  | { ok: true; courses: Course[] }
  | { ok: false; reason: "invalid"; ids: number[] }
  | { ok: false; reason: "network" | "server" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isCourse(value: unknown): value is Course {
  return isRecord(value)
    && typeof value.id === "number"
    && typeof value.code === "string"
    && typeof value.name === "string"
    && (value.teacher === null || typeof value.teacher === "string")
    && (value.day === 1 || value.day === 2 || value.day === 3 || value.day === 4 || value.day === 5)
    && typeof value.period === "number"
    && typeof value.room === "string"
    && typeof value.credits === "number"
    && typeof value.required === "boolean";
}

export async function loadCourses(fetchFn: FetchFn): Promise<LoadResult> {
  let response: Response;
  try {
    response = await fetchFn("/api/courses");
  } catch {
    return { ok: false, reason: "network" };
  }
  if (!response.ok) return { ok: false, reason: "server" };

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return { ok: false, reason: "invalid", ids: [] };
  }
  if (!Array.isArray(body)) return { ok: false, reason: "invalid", ids: [] };

  const values: unknown[] = body;
  const courses = values.filter(isCourse);
  if (courses.length === values.length) return { ok: true, courses };

  const ids = values.flatMap((value) =>
    !isCourse(value) && isRecord(value) && typeof value.id === "number" ? [value.id] : [],
  );
  return { ok: false, reason: "invalid", ids };
}
