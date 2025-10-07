import { useEffect, useState } from 'react';
import { Course, UserProgress, supabase } from '../lib/supabase';
import { CourseCard } from './CourseCard';
import { Header } from './Header';
import { useAuth } from '../contexts/AuthContext';
import { BookOpen } from 'lucide-react';

interface CourseListProps {
  onSelectCourse: (course: Course) => void;
}

export function CourseList({ onSelectCourse }: CourseListProps) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<Record<string, UserProgress>>({});
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadCourses();
    loadProgress();
  }, []);

  const loadCourses = async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error loading courses:', error);
    } else {
      setCourses(data || []);
    }
    setLoading(false);
  };

  const loadProgress = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id);

    if (error) {
      console.error('Error loading progress:', error);
    } else {
      const progressMap = (data || []).reduce((acc, p) => {
        acc[p.course_id] = p;
        return acc;
      }, {} as Record<string, UserProgress>);
      setProgress(progressMap);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading courses...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <BookOpen className="w-8 h-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900">Available Courses</h1>
          </div>
          <p className="text-lg text-gray-600">
            Explore our curated selection of courses and start your learning journey
          </p>
        </div>

        {courses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No courses available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                progress={progress[course.id]}
                onClick={() => onSelectCourse(course)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
