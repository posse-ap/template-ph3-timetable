import { useTimetable } from "./Layout.tsx";
import { useRef, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { saveCourse } from "../api/courses.ts";
import { days, type Course } from "../types.ts";
import { parseCourseId, useCourse } from "./Course.tsx";

export function CourseForm({ course }: { course?: Course }) {
  const navigate = useNavigate();
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");
  const fields = [
    ["code", "授業コード", "text", course?.code],
    ["name", "授業名", "text", course?.name],
    ["teacher", "担当", "text", course?.teacher],
    ["day", "曜日", "select", course?.day],
    ["period", "時限", "number", course?.period],
    ["room", "教室", "text", course?.room],
    ["credits", "単位", "number", course?.credits],
    ["required", "必修", "checkbox", undefined],
  ] as const;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const values = new FormData(event.currentTarget);
    const day = days.find(({ value }) => String(value) === values.get("day"))?.value;
    if (!day) return;
    busy.current = true;
    setPending(true);
    setErrors({});
    setMessage("");
    try {
      const result = await saveCourse({
        code: String(values.get("code")), name: String(values.get("name")),
        teacher: String(values.get("teacher")).trim() || null, day,
        period: Number(values.get("period")), room: String(values.get("room")),
        credits: Number(values.get("credits")), required: values.has("required"),
      }, course?.id);
      if (result.ok) await navigate(`/courses/${result.course.id}`);
      else {
        setErrors(result.errors);
        if (Object.keys(result.errors).length === 0) setMessage(result.message);
      }
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">{course ? "授業を編集" : "授業を登録"}</h1>
      <form className="grid max-w-md gap-3" onSubmit={(event) => void submit(event)}>
        {fields.map(([name, label, type, value]) => (
          <div key={name}>
            <label className="grid gap-1" htmlFor={name}>{label}</label>
            {type === "select" ? (
              <select className="rounded border p-2" id={name} name={name} defaultValue={value ?? ""} required>
                <option value="">選択してください</option>
                {days.map((day) => <option key={day.value} value={day.value}>{day.label}</option>)}
              </select>
            ) : type === "checkbox" ? <input type={type} id={name} name={name} defaultChecked={course?.required} /> : (
              <input className="w-full rounded border p-2" type={type} id={name} name={name}
                defaultValue={value ?? ""} required={name !== "teacher"} />
            )}
            {errors[name]?.map((error) => <p key={error} role="alert" className="text-red-700">{error}</p>)}
          </div>
        ))}
        {message && <p role="alert">{message}</p>}
        <button className="rounded bg-sky-800 px-3 py-2 text-white disabled:opacity-50" disabled={pending}>保存</button>
      </form>
    </section>
  );
}

function Edit({ id }: { id: number }) {
  const detail = useCourse(id);
  if (detail.status === "loading") return <p role="status">読み込み中</p>;
  if (detail.status === "error") return <p role="alert">{detail.message}</p>;
  return <CourseForm course={detail.data} />;
}

export function CourseEditor() {
  const { id } = useParams();
  const { session } = useTimetable();
  if (session.status === "loading") return <p role="status">読み込み中</p>;
  if (session.status !== "signed-in" || !session.user.is_admin) return <p>このページを見る権限がありません</p>;
  if (id === undefined) return <CourseForm />;
  const numericId = parseCourseId(id);
  return numericId === null ? <p>授業が見つかりません</p> : <Edit key={numericId} id={numericId} />;
}
