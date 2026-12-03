import { useEffect, useState } from "react";
import { AccountError, addEntry, getEntries, removeEntry, type Entry } from "../api/account.ts";
import { AddCourseForm } from "../components/AddCourseForm.tsx";
import { TimetableGrid } from "../components/TimetableGrid.tsx";
import type { Course } from "../types.ts";
import { formatCourse } from "../w01/timetable.ts";
import { useTimetable } from "./Layout.tsx";

const statusLabels = { pending: "申請中", approved: "承認", rejected: "却下" };

export function PersonalTimetable({ courses }: { courses: Course[] }) {
  const { setSession } = useTimetable();
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  function handleError(error: unknown) {
    if (error instanceof AccountError && error.status === 401) setSession({ status: "guest" });
    else setMessage(error instanceof Error ? error.message : "操作できませんでした");
  }

  useEffect(() => {
    const controller = new AbortController();
    void getEntries(controller.signal).then((data) => {
      if (!controller.signal.aborted) setEntries(data);
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      if (error instanceof AccountError && error.status === 401) setSession({ status: "guest" });
      else setMessage(error instanceof Error ? error.message : "時間割を読み込めませんでした");
    });
    return () => controller.abort();
  }, [setSession]);

  async function add(course: Course) {
    setPending(true);
    setMessage("");
    try {
      const entry = await addEntry(course.id);
      setEntries((current) => [...(current ?? []), entry]);
    } catch (error) {
      handleError(error);
    } finally {
      setPending(false);
    }
  }

  async function remove(id: number) {
    setPending(true);
    setMessage("");
    try {
      await removeEntry(id);
      setEntries((current) => current?.filter((entry) => entry.id !== id) ?? []);
    } catch (error) {
      handleError(error);
    } finally {
      setPending(false);
    }
  }

  const active = entries?.filter(({ status }) => status !== "rejected").map(({ course }) => course) ?? [];

  return (
    <section>
      <h1 className="mb-4 text-2xl font-bold">自分の時間割</h1>
      {message && <p role="alert">{message}</p>}
      {entries === null ? (!message && <p role="status">読み込み中</p>) : <>
        <fieldset disabled={pending}><AddCourseForm courses={courses} onAdd={(course) => void add(course)} /></fieldset>
        <TimetableGrid courses={active} />
        <p className="mt-3">合計 {active.reduce((total, course) => total + course.credits, 0)} 単位</p>
        <ul className="mt-2 grid gap-2">
          {entries.map((entry) => <li key={entry.id} className="flex flex-wrap items-center gap-2">
            {formatCourse(entry.course)} <span>{statusLabels[entry.status]}</span>
            {entry.status === "pending" && <button disabled={pending} className="rounded border px-2" type="button"
              onClick={() => void remove(entry.id)}>外す</button>}
          </li>)}
        </ul>
      </>}
    </section>
  );
}
