import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { lessons } from '@/lib/lessons-data';

export default function LessonDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [lesson, setLesson] = useState<{
    id: string;
    title: string;
    content: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setError('Lesson ID is missing');
      return;
    }
    const found = lessons.find((l) => l.id === id);
    if (found) {
      setLesson(found);
    } else {
      setError('Lesson not found.');
    }
  }, [id]);

  if (error) {
    return <p style={{ color: 'red' }}>{error}</p>;
  }

  if (!lesson) {
    return <p>Lesson not found.</p>;
  }

  return (
    <div style={{ maxWidth: 800, margin: '2rem auto', padding: '1.5rem' }}>
      <h1>{lesson.title}</h1>
      <article dangerouslySetInnerHTML={{ __html: lesson.content }} />
      <nav>
        <a href="/lessons" style={{ textDecoration: 'none', color: 'blue' }}>
          ← Back to lessons
        </a>
      </nav>
    </div>
  );
}
