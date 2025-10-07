import { Course, UserProgress } from '../lib/supabase';
import { Clock, BarChart, CheckCircle } from 'lucide-react';

interface CourseCardProps {
  course: Course;
  progress?: UserProgress;
  onClick: () => void;
}

export function CourseCard({ course, progress, onClick }: CourseCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer transition-all hover:shadow-xl hover:-translate-y-1 active:scale-[0.98]"
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={course.image_url}
          alt={course.title}
          className="w-full h-full object-cover transition-transform hover:scale-110"
        />
        {progress?.completed && (
          <div className="absolute top-3 right-3 bg-green-500 text-white px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 shadow-lg">
            <CheckCircle className="w-4 h-4" />
            Completed
          </div>
        )}
      </div>

      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{course.title}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>

        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>{course.duration}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BarChart className="w-4 h-4" />
            <span>{course.level}</span>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <p className="text-sm font-medium text-gray-700">
            Instructor: <span className="text-gray-900">{course.instructor}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
