import { NextResponse } from 'next/server';
import { menteeSupabaseAdmin } from '@/lib/supabase/server';
import { menteeCanAccessLesson } from '@/lib/auth/access';
import { AccountGroup } from '@/lib/auth/groups';

export async function GET(
  request: Request,
  { params }: { params: { lessonId: string } }
) {
  const { searchParams } = new URL(request.url);
  const menteeId = searchParams.get('menteeId');   // supplied by the UI / auth flow

  if (!menteeId) {
    return NextResponse.json({ error: 'menteeId query parameter required' }, { status: 400 });
  }

  // 1️⃣ Verify the mentee can access the lesson (uses RLS‑aware admin client).
  const canAccess = await menteeCanAccessLesson(menteeId, params.lessonId);

  if (!canAccess) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 });
  }

  // 2️⃣ (Optional) Perform an admin‑only action, e.g. insert a record into a
  //     “lesson_access_audit” table that only the service‑role key can write to.
  const { error } = await menteeSupabaseAdmin
    .from('lesson_access_audit')
    .insert({ lesson_id: params.lessonId, mentee_id: menteeId, accessed_at: new Date().toISOString() });

  if (error) {
    console.error('Admin insert error:', error);
    return NextResponse.json({ error: 'Failed to record access' }, { status: 500 });
  }

  return NextResponse.json({ granted: true, menteeId, lesson: params.lessonId });
}
