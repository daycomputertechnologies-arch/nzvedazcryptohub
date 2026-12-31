import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Lock,
  SearchX,
} from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, PressableCard } from '@/components/ui/Card';
import { StackHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { EmptyView } from '@/components/ui/StateViews';
import { Colors, Spacing } from '@/constants/theme';
import { getCourse } from '@/content/learn';
import { isConfirmedSession, useAuth } from '@/lib/auth/context';
import { useProgress } from '@/lib/progress';

export default function CourseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ slug: string }>();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const course = getCourse(slug);
  const { isComplete, completedCount } = useProgress();
  const { sessions } = useAuth();

  const menteeUnlocked = isConfirmedSession(sessions.mentee);

  if (!course) {
    return (
      <Screen edges={['top', 'bottom']}>
        <StackHeader title="Course" />
        <EmptyView
          icon={<SearchX color={Colors.textMuted} size={22} />}
          title="Course not found"
          message="That course may have moved or the link is incomplete."
          action={
            <Button
              title="Back to Learn"
              variant="secondary"
              size="sm"
              onPress={() => router.replace('/learn')}
            />
          }
        />
      </Screen>
    );
  }

  const totalMinutes = course.lessons.reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0);
  const publicCount = course.lessons.filter((lesson) => lesson.access === 'public').length;
  const completed = completedCount(course.slug, course.lessons.length);
  const progress = course.lessons.length > 0 ? completed / course.lessons.length : 0;

  return (
    <Screen edges={['top', 'bottom']}>
      <StackHeader title="Course" subtitle={course.level} />

      <Card style={styles.heroCard}>
        <View style={styles.badgeRow}>
          <Badge label={course.level} tone={course.level === 'Beginner' ? 'teal' : 'blue'} />
          <Badge label={`${publicCount} free lessons`} tone="neutral" />
        </View>
        <AppText variant="h1">{course.title}</AppText>
        <AppText variant="body" color={Colors.textSecondary}>
          {course.description}
        </AppText>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <BookOpen color={Colors.textMuted} size={15} />
            <AppText variant="caption" color={Colors.textMuted}>
              {course.lessons.length} lessons
            </AppText>
          </View>
          <View style={styles.metaItem}>
            <Clock color={Colors.textMuted} size={15} />
            <AppText variant="caption" color={Colors.textMuted}>
              {totalMinutes} minutes
            </AppText>
          </View>
        </View>
        <View style={styles.progressBlock}>
          <View style={styles.progressHeader}>
            <AppText variant="caption" color={Colors.textSecondary}>
              Your progress on this device
            </AppText>
            <AppText variant="caption" color={Colors.teal} style={styles.progressCount}>
              {completed}/{course.lessons.length}
            </AppText>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
        </View>
      </Card>

      <View style={styles.listHeader}>
        <AppText variant="h2">Lessons</AppText>
        <AppText variant="caption" color={Colors.textMuted}>
          Tap a lesson to start
        </AppText>
      </View>

      <View style={styles.lessonList}>
        {course.lessons.map((lesson, index) => {
          const done = isComplete(course.slug, lesson.slug);
          const locked = lesson.access === 'mentee' && !menteeUnlocked;
          return (
            <PressableCard
              key={lesson.slug}
              onPress={() =>
                router.push({
                  pathname: '/lesson/[course]/[lesson]',
                  params: { course: course.slug, lesson: lesson.slug },
                })
              }
              style={styles.lessonCard}
              accessibilityLabel={`${lesson.title}${locked ? ', mentee lesson' : ''}`}>
              <View style={styles.lessonTop}>
                {done ? (
                  <CheckCircle2 color={Colors.teal} size={22} />
                ) : locked ? (
                  <View style={styles.indexCircle}>
                    <Lock color={Colors.textMuted} size={13} />
                  </View>
                ) : (
                  <View style={styles.indexCircle}>
                    <AppText variant="caption" color={Colors.textSecondary} style={styles.indexText}>
                      {index + 1}
                    </AppText>
                  </View>
                )}
                <View style={styles.lessonTitleWrap}>
                  <AppText variant="h3">{lesson.title}</AppText>
                  <AppText variant="small" color={Colors.textSecondary} numberOfLines={2}>
                    {lesson.summary}
                  </AppText>
                </View>
              </View>
              <View style={styles.lessonMeta}>
                <View style={styles.metaItem}>
                  <Clock color={Colors.textMuted} size={13} />
                  <AppText variant="caption" color={Colors.textMuted}>
                    {lesson.estimatedMinutes} min
                  </AppText>
                </View>
                {lesson.quiz && lesson.quiz.length > 0 ? (
                  <AppText variant="caption" color={Colors.textMuted}>
                    Quiz included
                  </AppText>
                ) : null}
                <View style={styles.metaSpacer} />
                <Badge
                  label={locked ? 'Mentee · locked' : lesson.access === 'mentee' ? 'Mentee' : 'Free'}
                  tone={locked ? 'warning' : lesson.access === 'mentee' ? 'blue' : 'teal'}
                />
                {done ? <Badge label="Done" tone="positive" /> : null}
              </View>
            </PressableCard>
          );
        })}
      </View>

      {!menteeUnlocked ? (
        <Card style={styles.noteCard}>
          <View style={styles.noteRow}>
            <Circle color={Colors.textMuted} size={10} fill={Colors.textMuted} />
            <AppText variant="small" color={Colors.textSecondary} style={styles.noteText}>
              Free lessons are open to everyone. Mentee lessons unlock when you sign in with a
              Mentee account.
            </AppText>
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    gap: Spacing.sm + 2,
    padding: Spacing.lg,
    marginTop: Spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  progressBlock: {
    marginTop: Spacing.xs,
    gap: 7,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  progressCount: {
    fontFamily: 'Poppins_600SemiBold',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.surface2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.teal,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  lessonList: {
    gap: Spacing.sm + 2,
  },
  lessonCard: {
    gap: Spacing.md,
    padding: Spacing.md + 2,
  },
  lessonTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  indexCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
    marginTop: 1,
  },
  indexText: {
    fontFamily: 'Poppins_600SemiBold',
  },
  lessonTitleWrap: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  lessonMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingLeft: 26 + Spacing.md,
  },
  metaSpacer: {
    flex: 1,
  },
  noteCard: {
    marginTop: Spacing.lg,
    padding: Spacing.md + 2,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  noteText: {
    flex: 1,
  },
});
