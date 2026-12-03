import { useState, type FormEvent } from "react";
import { Navigate } from "react-router";
import { login } from "../api/account.ts";
import { useTimetable } from "./Layout.tsx";

export function Login() {
  const { session, setSession } = useTimetable();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setPending(true);
    setMessage("");
    try {
      const user = await login(String(data.get("email")), String(data.get("password")));
      setSession({ status: "signed-in", user });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "ログインできませんでした");
    } finally {
      setPending(false);
    }
  }

  if (session.status === "signed-in") return <Navigate to="/" replace />;

  return (
    <section className="max-w-sm">
      <h1 className="mb-4 text-2xl font-bold">ログイン</h1>
      <form className="grid gap-3" onSubmit={(event) => void submit(event)}>
        <label className="grid gap-1">メールアドレス
          <input className="rounded border p-2" name="email" type="email" required autoComplete="username" />
        </label>
        {message && <p role="alert">{message}</p>}
        <label className="grid gap-1">パスワード
          <input className="rounded border p-2" name="password" type="password" required autoComplete="current-password" />
        </label>
        <button className="rounded bg-sky-800 px-3 py-2 text-white" disabled={pending}>ログイン</button>
      </form>
    </section>
  );
}
