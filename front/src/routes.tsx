import { CourseEditor } from "./pages/CourseEditor.tsx";
import { Login } from "./pages/Login.tsx";
import { createBrowserRouter, Navigate } from "react-router";
import { CoursePage } from "./pages/Course.tsx";
import { Courses } from "./pages/Courses.tsx";
import { Layout, useTimetable } from "./pages/Layout.tsx";
import { PersonalTimetable } from "./pages/PersonalTimetable.tsx";

export function Home() {
  const { list, session } = useTimetable();
  if (session.status === "loading") return <p role="status">読み込み中</p>;
  if (session.status === "guest") return <Navigate to="/login" replace />;
  if (list.status === "loading") return <p role="status">読み込み中</p>;
  if (list.status === "error") return <p role="alert">{list.message}</p>;
  return <PersonalTimetable courses={list.data} />;
}

export const router = createBrowserRouter([{
  element: <Layout />,
  children: [
    { path: "login", element: <Login /> },
    { index: true, element: <Home /> },
    { path: "courses", element: <Courses /> },
    { path: "courses/new", element: <CourseEditor /> },
    { path: "courses/:id/edit", element: <CourseEditor /> },
    { path: "courses/:id", element: <CoursePage /> },
    { path: "*", element: <p>ページが見つかりません</p> },
  ],
}]);
