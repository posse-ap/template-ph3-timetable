import type { CourseDetail } from "../api/courses.ts";

export function CourseDetailView({ course }: { course: CourseDetail }) {
  return (
    <article className="rounded-lg border border-slate-200 p-4">
      <h2 className="text-xl font-bold">{course.name}</h2>
      <p>{course.room} · {course.teacher ?? "担当未定"} · {course.credits}単位</p>
      {course.tags.length > 0 && <p className="mt-2">{course.tags.join(" / ")}</p>}
      <h3 className="mt-4 font-semibold">レビュー</h3>
      {course.reviews.length === 0 && <p>レビューはまだありません</p>}
      <ul className="grid gap-2">
        {course.reviews.map((review) => (
          <li key={review.id} className="rounded bg-slate-50 p-2">
            <p className="whitespace-pre-wrap">{review.body}</p>
            <small>{review.author}</small>
          </li>
        ))}
      </ul>
    </article>
  );
}
