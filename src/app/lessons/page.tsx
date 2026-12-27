import { useEffect, useState } from 'react';

export default function LessonsPage() {
  const [lessons, setLessons] = useState<Array<{ id: string; title: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchLessons() {
      try {
        const res = await fetch('/api/lessons', { cache: 'no-store' });
        if (!res.ok) throw new Error('Failed to fetch lessons');
        const data = await res.json();
        setLessons(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetchLessons();
  }, []);

  if (loading) {
    return <p>Loading lessons…</p>;
  }

  if (error) {
    return <p style={{ color: 'red' }}>{error}</p>;
  }

  if (!lessons.length) {
    return <p>No lessons found.</p>;
  }

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: '1.5rem' }}>
      <h1>Lessons</h1>
      <ul>
        {lessons.map((lesson) => (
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
