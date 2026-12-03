import { useState } from "react";
import { days, type Course, type Day } from "../types.ts";

export function AddCourseForm({ courses, onAdd }: {
  courses: readonly Course[];
  onAdd: (course: Course) => void;
}) {
  const [day, setDay] = useState<Day | null>(null);
  const [selected, setSelected] = useState("");
  const options = courses.filter((course) => course.day === day);
  const course = options.find(({ id }) => String(id) === selected);

  return (
    <form className="my-4 flex flex-wrap items-end gap-3" onSubmit={(event) => {
      event.preventDefault();
      if (course) onAdd(course);
    }}>
      <label className="grid gap-1">曜日
        <select className="rounded border p-2" value={day ?? ""} onChange={({ target }) => {
          setDay(days.find(({ value }) => String(value) === target.value)?.value ?? null);
          setSelected("");
        }}>
          <option value="">曜日を選ぶ</option>
          {days.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className="grid gap-1">授業
        <select className="rounded border p-2" value={selected} onChange={({ target }) => setSelected(target.value)}>
          <option value="">授業を選ぶ</option>
          {options.map(({ id, period, name }) => <option key={id} value={id}>{period}限 {name}</option>)}
        </select>
      </label>
      <button className="rounded bg-sky-800 px-3 py-2 text-white disabled:opacity-50" disabled={!course}>時間割に入れる</button>
    </form>
  );
}
