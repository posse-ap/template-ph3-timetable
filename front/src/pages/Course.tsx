import { useTimetable } from "./Layout.tsx";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { getCourse, type CourseDetail, type LoadState } from "../api/courses.ts";
import { CourseDetailView } from "../components/CourseDetailView.tsx";

export function useCourse(id: number) {
  const { session } = useTimetable();
  const userId = session.status === "signed-in" ? session.user.id : null;
  const [detail, setDetail] = useState<LoadState<CourseDetail>>({ status: "loading" });
  useEffect(() => {
    const controller = new AbortController();
    void getCourse(id, controller.signal).then((result) => {
      if (!controller.signal.aborted) setDetail(result);
    });
    return () => controller.abort();
  }, [id, userId]);
  return detail;
}

export function parseCourseId(value: string | undefined): number | null {
  if (value === undefined || !/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function CourseContent({ id }: { id: number }) {
  const { session } = useTimetable();
  const detail = useCourse(id);
  if (detail.status === "loading") return <p role="status">読み込み中</p>;
  if (detail.status === "error") return <p role="alert">{detail.message}</p>;
  return <>
    {session.status === "signed-in" && session.user.is_admin &&
      <Link className="mb-3 inline-block text-sky-800" to={`/courses/${id}/edit`}>授業を編集</Link>}
    <CourseDetailView course={detail.data} author={session.status === "signed-in" ? session.user.name : undefined} />
  </>;
}

export function CoursePage() {
  const id = parseCourseId(useParams().id);
  return id === null ? <p>授業が見つかりません</p> : <CourseContent key={id} id={id} />;
}
