import { apiRequest, isObject } from "./http.ts";
import type { Course } from "../types.ts";
import { isCourse } from "../w02/api.ts";

export type Review = { id: number; body: string; author: string; created_at: string };
export type CourseDetail = Course & { tags: string[]; reviews: Review[] };
export type LoadState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; message: string };

function isReview(value: unknown): value is Review {
  return isObject(value) && typeof value.id === "number" && typeof value.body === "string"
    && typeof value.author === "string" && typeof value.created_at === "string";
}

function isDetail(value: unknown): value is CourseDetail {
  if (!isObject(value)) return false;
  const { tags, reviews } = value;
  return isCourse(value) && Array.isArray(tags) && tags.every((tag: unknown) => typeof tag === "string")
    && Array.isArray(reviews) && reviews.every(isReview);
}

function isCourseList(value: unknown): value is Course[] {
  return Array.isArray(value) && value.every(isCourse);
}

async function load<T>(url: string, isValid: (value: unknown) => value is T, signal?: AbortSignal): Promise<LoadState<T>> {
  let response: Response;
  try {
    response = await apiRequest(url, { signal });
  } catch {
    return { status: "error", message: "通信できませんでした" };
  }
  if (response.status === 404 && url !== "/api/courses") {
    return { status: "error", message: "授業が見つかりません" };
  }
  if (!response.ok) return { status: "error", message: "授業を読み込めませんでした" };

  try {
    const body: unknown = await response.json();
    if (isObject(body) && isValid(body.data)) return { status: "ready", data: body.data };
  } catch {
    // An unreadable response is handled like other invalid data.
  }
  return { status: "error", message: "授業のデータに不備があります" };
}

export function getCourses(signal?: AbortSignal) {
  return load("/api/courses", isCourseList, signal);
}

export function getCourse(id: number, signal?: AbortSignal) {
  return load(`/api/courses/${id}`, isDetail, signal);
}

export type CourseInput = Omit<Course, "id">;
export type SaveResult =
  | { ok: true; course: Course }
  | { ok: false; message: string; errors: Record<string, string[]> };

export async function saveCourse(input: CourseInput, id?: number): Promise<SaveResult> {
  const failure = { ok: false, message: "授業を保存できませんでした", errors: {} } satisfies SaveResult;
  try {
    const response = await apiRequest(id === undefined ? "/api/courses" : `/api/courses/${id}`, {
      method: id === undefined ? "POST" : "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body: unknown = await response.json();
    if (!isObject(body)) return failure;
    if (response.ok && isCourse(body.data)) return { ok: true, course: body.data };
    if (response.status === 422 && isObject(body.errors)) {
      const errors: Record<string, string[]> = {};
      for (const [field, messages] of Object.entries(body.errors)) {
        if (Array.isArray(messages) && messages.every((message: unknown) => typeof message === "string")) {
          errors[field] = messages;
        }
      }
      return { ...failure, errors };
    }
    return failure;
  } catch {
    return failure;
  }
}
