import React from 'react';
import { PlayCircle } from 'lucide-react';

type ClassroomCourse = {
  title: string;
  imageUrl: string;
  imageAlt: string;
  lessons: string;
  modules: string;
  enrolled: boolean;
};

export default function StudentCourseShelf({ courses, selectedCourse, onOpen }: {
  courses: ClassroomCourse[];
  selectedCourse: string;
  onOpen: (title: string) => void;
}) {
  return <section aria-labelledby="classroom-courses">
    <h2 id="classroom-courses" className="text-xl font-bold text-white">Your classroom</h2>
    <div className="mt-5 grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {courses.filter((course) => course.enrolled).map((course) => <article key={course.title} className={`flex min-w-0 flex-col overflow-hidden rounded-lg border bg-[#0b1520] ${selectedCourse === course.title ? 'border-emerald-300/60' : 'border-white/15'}`}>
        <div className="aspect-video overflow-hidden bg-[#17161d]"><img src={course.imageUrl} alt={course.imageAlt} className="h-full w-full object-contain" loading="lazy" /></div>
        <div className="flex flex-1 flex-col p-4">
          <p className="text-xs font-semibold text-emerald-300">Enrolled</p>
          <h3 className="mt-2 text-base font-bold leading-7 text-white">{course.title}</h3>
          <p className="mt-2 text-xs leading-6 text-slate-300">{course.modules} / {course.lessons}</p>
          <button type="button" onClick={() => onOpen(course.title)} className="lms-btn lms-btn-primary mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md px-4 py-3 text-sm font-bold">
            <PlayCircle className="h-4 w-4 shrink-0" aria-hidden="true" /> Open class
          </button>
        </div>
      </article>)}
    </div>
  </section>;
}
