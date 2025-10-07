import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AuthForm } from './components/AuthForm';
import { CourseList } from './components/CourseList';
import { CourseDetail } from './components/CourseDetail';
import { Course } from './lib/supabase';

function AppContent() {
  const { user, loading } = useAuth();
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  if (selectedCourse) {
    return (
      <CourseDetail
        course={selectedCourse}
        onBack={() => {
          setSelectedCourse(null);
          setRefreshKey((k) => k + 1);
        }}
        onProgressUpdate={() => setRefreshKey((k) => k + 1)}
      />
    );
  }

  return (
    <CourseList
      key={refreshKey}
      onSelectCourse={setSelectedCourse}
    />
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
