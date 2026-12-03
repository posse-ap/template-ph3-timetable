import { useEffect, useState } from "react";
import { Link, Outlet, useOutletContext } from "react-router";
import { getCourses, type LoadState } from "../api/courses.ts";
import { AccountError, getUser, logout, type User } from "../api/account.ts";
import type { Course } from "../types.ts";

export type Session = { status: "loading" | "guest" } | { status: "signed-in"; user: User };

type Context = {
  list: LoadState<Course[]>;
  session: Session;
  setSession: (session: Session) => void;
};

export function useTimetable() {
  return useOutletContext<Context>();
}

export function Layout() {
  const [list, setList] = useState<LoadState<Course[]>>({ status: "loading" });
  const [session, setSession] = useState<Session>({ status: "loading" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void getUser(controller.signal).then((user) => {
      if (!controller.signal.aborted) setSession({ status: "signed-in", user });
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      setSession({ status: "guest" });
      if (!(error instanceof AccountError && error.status === 401)) setMessage("ログイン状態を確認できませんでした");
    });
    return () => controller.abort();
  }, []);

  async function signOut() {
    setMessage("");
    try {
      await logout();
      setSession({ status: "guest" });
    } catch {
      setMessage("ログアウトできませんでした");
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    void getCourses(controller.signal).then((result) => {
      if (!controller.signal.aborted) setList(result);
    });
    return () => controller.abort();
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <nav aria-label="メイン" className="mb-6 flex gap-4 border-b pb-3 text-sky-800">
        <Link to="/">自分の時間割</Link>
        <Link to="/courses">授業の一覧</Link>
        {session.status === "signed-in" ? <>
          <span className="ml-auto">{session.user.name}</span>
          <button type="button" onClick={() => void signOut()}>ログアウト</button>
        </> : session.status === "guest" && <Link className="ml-auto" to="/login">ログイン</Link>}
      </nav>
      {message && <p role="alert">{message}</p>}
      <Outlet context={{ list, session, setSession } satisfies Context} />
    </main>
  );
}
