import type { Course } from "../types.ts";
import { formatCourse } from "../w01/timetable.ts";

export function SelectedCourses({ courses, onRemove }: {
  courses: readonly Course[];
  onRemove: (id: number) => void;
}) {
  const credits = courses.reduce((total, course) => total + course.credits, 0);
  return (
    <section className="my-4">
      <p>合計 {credits} 単位</p>
      <ul className="mt-2 grid gap-2">
        {courses.map((course) => (
          <li key={course.id} className="flex flex-wrap items-center gap-2">
            {formatCourse(course)}
            <button className="rounded border px-2" type="button" onClick={() => onRemove(course.id)}>外す</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
