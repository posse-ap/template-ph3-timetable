import { useRef, useState, type FormEvent } from "react";
import { postReview, type CourseDetail, type Review } from "../api/courses.ts";

const messages = {
  guest: "ログインするとレビューを書けます",
  unapproved: "受講が承認された授業にだけレビューを書けます",
  posted: "この授業にはもうレビューを書いています",
};

export function CourseDetailView({ course, author }: { course: CourseDetail; author?: string }) {
  const [draft, setDraft] = useState("");
  const [current, setCurrent] = useState<Review | null>(null);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  const busy = useRef(false);
  const reviews = current && !course.reviews.some((review) => review.id === current.id)
    ? [...course.reviews, current] : course.reviews;
  const access = author ? (saved ? "posted" : course.review_access) : "guest";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || !author || busy.current) return;
    busy.current = true;
    setMessage("");
    setDraft("");
    setCurrent({ id: -1, body, author, created_at: new Date().toISOString() });
    try {
      setCurrent(await postReview(course.id, body));
      setSaved(true);
    } catch (error) {
      setCurrent(null);
      setDraft(draft);
      setMessage(error instanceof Error ? error.message : "レビューを投稿できませんでした");
    } finally {
      busy.current = false;
    }
  }

  return (
    <article className="rounded-lg border border-slate-200 p-4">
      <h2 className="text-xl font-bold">{course.name}</h2>
      <p>{course.room} · {course.teacher ?? "担当未定"} · {course.credits}単位</p>
      {course.tags.length > 0 && <p className="mt-2">{course.tags.join(" / ")}</p>}
      <h3 className="mt-4 font-semibold">レビュー</h3>
      {reviews.length === 0 && <p>レビューはまだありません</p>}
      <ul className="grid gap-2">
        {reviews.map((review) => (
          <li key={review.id} className="rounded bg-slate-50 p-2">
            <p className="whitespace-pre-wrap">{review.body}</p>
            <small>{review.author}</small>
          </li>
        ))}
      </ul>
      {access === "allowed" ? (
        <form className="mt-4 grid max-w-lg gap-2" onSubmit={(event) => void submit(event)}>
          <label className="grid gap-1">レビューを書く
            <textarea className="rounded border p-2" value={draft} onChange={(event) => setDraft(event.target.value)}
              required disabled={current?.id === -1} />
          </label>
          {message && <p role="alert">{message}</p>}
          <button className="rounded bg-sky-800 px-3 py-2 text-white" disabled={current?.id === -1}>投稿する</button>
        </form>
      ) : <p className="mt-4">{messages[access]}</p>}
    </article>
  );
}
