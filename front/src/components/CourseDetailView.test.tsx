import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { postReview, type CourseDetail } from "../api/courses.ts";
import { CourseDetailView } from "./CourseDetailView.tsx";

vi.mock("../api/courses.ts", () => ({ postReview: vi.fn() }));

const course: CourseDetail = {
  id: 1, code: "CS101", name: "授業", teacher: null, day: 1, period: 1, room: "J201",
  credits: 2, required: true, tags: [], reviews: [], review_access: "allowed",
};

afterEach(cleanup);

test("応答前に追加し、失敗時は消して本文を元に戻す", async () => {
  let reject: (error: Error) => void = () => {};
  vi.mocked(postReview).mockReturnValue(new Promise((_, bad) => { reject = bad; }));
  render(<CourseDetailView course={course} author="学生" />);
  const user = userEvent.setup();
  const input = screen.getByRole("textbox");
  await user.type(input, "授業の感想");
  await user.click(screen.getByRole("button", { name: "投稿する" }));
  expect(screen.getByText("授業の感想")).toBeInTheDocument();
  expect(input).toHaveValue("");
  reject(new Error("送信エラー"));
  expect(await screen.findByRole("alert")).toHaveTextContent("送信エラー");
  expect(screen.queryByText("授業の感想", { selector: "li p" })).toBeNull();
  expect(input).toHaveValue("授業の感想");
});

test("受講が承認されていない場合は理由を表示する", () => {
  render(<CourseDetailView course={{ ...course, review_access: "unapproved" }} author="学生" />);
  expect(screen.getByText("受講が承認された授業にだけレビューを書けます")).toBeInTheDocument();
  expect(screen.queryByRole("textbox")).toBeNull();
});
