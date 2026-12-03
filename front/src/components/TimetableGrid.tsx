import { days, type Course } from "../types.ts";
import { PeriodCell } from "./PeriodCell.tsx";

const periods = [1, 2, 3, 4, 5, 6];

export function TimetableGrid({ courses, onSelect }: { courses: readonly Course[]; onSelect?: (course: Course) => void }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table aria-label="時間割" className="w-full min-w-[48rem] table-fixed border-collapse">
        <thead className="bg-slate-100">
          <tr>
            <th className="w-16 p-2" scope="col">時限</th>
            {days.map(({ label }) => <th className="p-2" scope="col" key={label}>{label}</th>)}
          </tr>
        </thead>
        <tbody>
          {periods.map((period) => (
            <tr key={period}>
              <th className="border border-slate-200 bg-slate-50 p-2" scope="row">{period}限</th>
              {days.map(({ value }) => (
                <PeriodCell
                  key={value}
                  onSelect={onSelect}
                  courses={courses.filter((course) => course.day === value && course.period === period)}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
