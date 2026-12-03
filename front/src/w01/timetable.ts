export type Day = 1 | 2 | 3 | 4 | 5;

export type Course = {
  id: number;
  code: string;
  name: string;
  teacher: string | null;
  day: Day;
  period: number;
  room: string;
  credits: number;
  required: boolean;
};

const dayNames = { 1: "月", 2: "火", 3: "水", 4: "木", 5: "金" } as const;

export function formatCourse(course: Course): string {
  return `${dayNames[course.day]}${course.period} ${course.name}（${course.room}／${course.teacher ?? "担当未定"}）`;
}

export function coursesOnDay(courses: readonly Course[], day: Day): Course[] {
  return courses.filter((course) => course.day === day);
}

export function sortCourses(courses: readonly Course[]): Course[] {
  return [...courses].sort((left, right) => left.day - right.day || left.period - right.period);
}
