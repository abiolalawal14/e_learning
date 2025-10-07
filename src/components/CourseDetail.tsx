import { useEffect, useState } from 'react';
import { Course, Lesson, UserProgress, supabase } from '../lib/supabase';
import { Header } from './Header';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, Clock, BarChart, CheckCircle, Circle } from 'lucide-react';

interface CourseDetailProps {
  course: Course;
  onBack: () => void;
  onProgressUpdate: () => void;
}

export function CourseDetail({ course, onBack, onProgressUpdate }: CourseDetailProps) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadLessons();
    loadProgress();
  }, [course.id]);

  const loadLessons = async () => {
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('course_id', course.id)
      .order('order_number', { ascending: true });

    if (error) {
      console.error('Error loading lessons:', error);
    } else {
      setLessons(data || []);
    }
    setLoading(false);
  };

  const loadProgress = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('course_id', course.id)
      .maybeSingle();

    if (error) {
      console.error('Error loading progress:', error);
    } else {
      setProgress(data);
    }
  };

  const handleMarkComplete = async () => {
    if (!user || completing) return;

    setCompleting(true);

    try {
      if (progress) {
        const { error } = await supabase
          .from('user_progress')
          .update({
            completed: !progress.completed,
            completed_at: !progress.completed ? new Date().toISOString() : null,
          })
          .eq('id', progress.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_progress')
          .insert({
            user_id: user.id,
            course_id: course.id,
            completed: true,
            completed_at: new Date().toISOString(),
          });

        if (error) throw error;
      }

      await loadProgress();
      onProgressUpdate();
    } catch (error) {
      console.error('Error updating progress:', error);
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading course details...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back to Courses</span>
        </button>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="relative h-72">
            <img
              src={course.image_url}
              alt={course.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
              <h1 className="text-4xl font-bold mb-2">{course.title}</h1>
              <p className="text-lg opacity-90">by {course.instructor}</p>
            </div>
          </div>

          <div className="p-8">
            <div className="flex items-center gap-6 mb-6 pb-6 border-b border-gray-200">
              <div className="flex items-center gap-2 text-gray-700">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="font-medium">{course.duration}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <BarChart className="w-5 h-5 text-blue-600" />
                <span className="font-medium">{course.level}</span>
              </div>
              {progress?.completed && (
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">Completed</span>
                </div>
              )}
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-3">About This Course</h2>
              <p className="text-gray-600 leading-relaxed">{course.description}</p>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Course Lessons</h2>
              <div className="space-y-3">
                {lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="bg-slate-50 rounded-lg p-5 hover:bg-slate-100 transition"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm mt-0.5">
                        {lesson.order_number}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-2">{lesson.title}</h3>
                        <p className="text-sm text-gray-600 leading-relaxed">{lesson.content}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleMarkComplete}
              disabled={completing}
              className={`w-full py-4 rounded-lg font-semibold flex items-center justify-center gap-3 transition active:scale-[0.98] ${
                progress?.completed
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  : 'bg-green-600 text-white hover:bg-green-700'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {progress?.completed ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Mark as Incomplete
                </>
              ) : (
                <>
                  <Circle className="w-5 h-5" />
                  Mark as Complete
                </>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
