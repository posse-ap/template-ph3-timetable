import { Link, useNavigate, useSearchParams } from "react-router";
import { TimetableGrid } from "../components/TimetableGrid.tsx";
import { days } from "../types.ts";
import { useTimetable } from "./Layout.tsx";

export function Courses() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const day = params.get("day");
  const active = days.find(({ value }) => String(value) === day)?.value;
  const { list, session } = useTimetable();

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">授業の一覧</h1>
      {session.status === "signed-in" && session.user.is_admin &&
        <Link className="mb-3 inline-block text-sky-800" to="/courses/new">授業を登録</Link>}
      <label className="mb-4 block">曜日
        <select className="ml-2 rounded border p-2" value={active ?? ""} onChange={(event) =>
          setParams(event.target.value ? { day: event.target.value } : {})
        }>
          <option value="">全部</option>
          {days.map(({ label, value }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      {day !== null && active === undefined && <p role="alert">曜日の指定が正しくありません</p>}
      {list.status === "loading" && <p role="status">読み込み中</p>}
      {list.status === "error" && <p role="alert">{list.message}</p>}
      {list.status === "ready" && (list.data.length === 0 ? <p>授業はまだありません</p> : (
        <TimetableGrid courses={list.data.filter((course) => active === undefined || course.day === active)}
          onSelect={(course) => void navigate(`/courses/${course.id}`)} />
      ))}
    </section>
  );
}
