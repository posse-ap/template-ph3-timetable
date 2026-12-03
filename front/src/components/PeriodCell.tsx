import type { Course } from "../types.ts";
import { CourseCard } from "./CourseCard.tsx";

export function PeriodCell({ courses, onSelect }: { courses: readonly Course[]; onSelect?: (course: Course) => void }) {
  return (
    <td className="border border-slate-200 p-2 align-top">
      {courses.length === 0 ? "—" : (
        <div className="grid gap-2">
          {courses.map((course) => onSelect ? (
            <button className="w-full text-left" type="button" key={course.id} onClick={() => onSelect(course)}>
              <CourseCard course={course} />
            </button>
          ) : <CourseCard key={course.id} course={course} />)}
        </div>
      )}
    </td>
  );
}
