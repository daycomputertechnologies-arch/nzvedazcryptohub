export type Lesson = {
  id: string;
  title: string;
  content: string;
};

// Static lesson data – used by the UI pages.
// In a production app this would come from Supabase or a CMS.
export const lessons: Lesson[] = [
  {
    id: 'lesson-1',
    title: 'Introduction to Supabase',
    content:
      'Learn the basics of Supabase: project setup, authentication, and storage.',
  },
  {
    id: 'lesson-2',
    title: 'Building Auth with next-auth',
    content:
      'How to integrate NextAuth.js with Supabase for email/password sign-in.',
  },
  {
    id: 'lesson-3',
    title: 'Storing Data in Tables',
    content:
      'Creating and querying tables in a Supabase PostgreSQL database.',
  },
  {
    id: 'lesson-4',
    title: 'Real‑time Updates',
    content:
      'Using Supabase Realtime to listen to database changes.',
  },
  {
    id: 'lesson-5',
    title: 'Security Best Practices',
    content:
      'Row‑level security (RLS) policies, JWT validation, and protecting your API routes.',
  },
];
