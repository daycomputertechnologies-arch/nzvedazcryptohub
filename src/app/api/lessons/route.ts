import { NextResponse } from 'next/server';

 // Static list of lessons for demonstration purposes.
 // In a real app this would come from Supabase or a database.
 const lessons = [
   { id: 'lesson-1', title: 'Introduction to Supabase' },
   { id: 'lesson-2', title: 'Building Auth with next-auth' },
   { id: 'lesson-3', title: 'Storing Data in Tables' },
   { id: 'lesson-4', title: 'Real‑time Updates' },
   { id: 'lesson-5', title: 'Security Best Practices' },
 ];

 export async function GET() {
   return NextResponse.json(lessons);
 }
