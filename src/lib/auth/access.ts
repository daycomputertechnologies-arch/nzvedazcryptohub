import { menteeSupabase } from '../supabase/client';
import { getEffectiveGroup, AccountGroup } from '../auth/groups';

/**
 * Returns `true` if the mentee (identified by `menteeId`) can view the lesson
 * identified by `lessonId`. The function:
 *   1️⃣ Resolves the mentee’s effective group (general / mentee) via the
 *      group‑resolution helpers you already have.
 *   2️⃣ Pulls the lesson row (the table is set up with RLS so each mentee only
 *      sees allowed rows).
 *   3️⃣ Checks an explicit mentee‑allowlist, then falls back to “general”
 *      group access.
 */
export async function menteeCanAccessLesson(menteeId: string, lessonId: string) {
  const effectiveGroup = await getEffectiveGroup(menteeId); // from groups.ts

  const { data, error } = await menteeSupabase
    .from('lessons')
    .select('id, title, mentee_allowlist') // assume a column that stores allowed mentee IDs
    .eq('id', lessonId)
    .single();

  if (error || !data) return false;

  // Explicit allow‑list takes precedence.
  if (Array.isArray(data.mentee_allowlist) && data.mentee_allowlist.includes(menteeId)) {
    return true;
  }

  // If the lesson belongs to the “general” group, allow everybody.
  if (effectiveGroup === AccountGroup.General) return true;

  return false;
}
