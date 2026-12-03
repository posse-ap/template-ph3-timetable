import type { Course } from "../types.ts";

export function CourseCard({ course }: { course: Course }) {
  return (
    <article className="rounded-lg border border-sky-200 bg-sky-50 p-2 text-sm">
      <div className="font-semibold text-sky-950">{course.name}</div>
      <div className="mt-1 text-slate-700">{course.room} · {course.teacher ?? "担当未定"}</div>
      {course.required && <div className="mt-1 text-xs font-semibold text-sky-800">必修</div>}
    </article>
  );
}
