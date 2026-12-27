import { useState, useEffect } from 'react';
import { lessons } from '@/lib/lessons-data';

export default function LessonsPage() {
  const [lessonList, setLessonList] = useState<Array<{ id: string; title: string }>>(
    lessons.map((l) => ({ id: l.id, title: l.title }))
  );
  const [error, setError] = useState<string | null>(null);

  // No async fetch needed – we use the static data directly.
  useEffect(() => {
    // Could perform additional async loading here if desired.
    setError(null);
  }, []);

  if (error) {
    return <p style={{ color: 'red' }}>{error}</p>;
  }

  if (!lessonList.length) {
    return <p>No lessons found.</p>;
  }

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: '1.5rem' }}>
      <h1>Lessons</h1>
      <ul>
        {lessonList.map((lesson) => (
          <li key={lesson.id}>
            <a href={`/lessons/${lesson.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              {lesson.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
