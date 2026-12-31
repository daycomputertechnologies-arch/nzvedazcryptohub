import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Award, BookOpen, Clock, GraduationCap } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { CourseCard } from '@/components/CourseCard';
import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { learnCourses, toCourseSummary } from '@/content/learn';
import { siteUrl } from '@/lib/api';
import { isConfirmedSession, useAuth } from '@/lib/auth/context';
import { openExternal } from '@/lib/openExternal';
import { useProgress } from '@/lib/progress';

type LevelFilter = 'All' | 'Beginner' | 'Intermediate';

const levels: LevelFilter[] = ['All', 'Beginner', 'Intermediate'];
const courseSummaries = learnCourses.map(toCourseSummary);
const totalLessons = learnCourses.reduce((sum, course) => sum + course.lessons.length, 0);
const totalMinutes = courseSummaries.reduce((sum, course) => sum + course.totalMinutes, 0);
const publicLessons = courseSummaries.reduce((sum, course) => sum + course.publicLessonCount, 0);

export default function LearnScreen() {
  const router = useRouter();
  const { completedCount, totalCompleted } = useProgress();
  const { sessions } = useAuth();
  const [level, setLevel] = useState<LevelFilter>('All');

  const menteeSignedIn = isConfirmedSession(sessions.mentee);

  const filtered = useMemo(
    () =>
      level === 'All'
        ? courseSummaries
        : courseSummaries.filter((course) => course.level === level),
    [level],
  );

  return (
    <Screen>
      <PageHeader
        eyebrow="Education"
        title="Learn"
        subtitle="Free, plain-language lessons on cryptocurrency, blockchain and safer self-custody."
      />

      <Card style={styles.overviewCard}>
        <View style={styles.overviewRow}>
          <View style={styles.overviewItem}>
            <View style={styles.iconCircle}>
              <BookOpen color={Colors.teal} size={18} />
            </View>
            <AppText variant="h3">{courseSummaries.length}</AppText>
            <AppText variant="caption" color={Colors.textMuted}>
              Courses
            </AppText>
          </View>
          <View style={styles.overviewDivider} />
          <View style={styles.overviewItem}>
            <View style={styles.iconCircle}>
              <Award color="#93C5FD" size={18} />
            </View>
            <AppText variant="h3">{publicLessons}</AppText>
            <AppText variant="caption" color={Colors.textMuted}>
              Free lessons
            </AppText>
          </View>
          <View style={styles.overviewDivider} />
          <View style={styles.overviewItem}>
            <View style={styles.iconCircle}>
              <Clock color={Colors.teal} size={18} />
            </View>
            <AppText variant="h3">{totalMinutes}</AppText>
            <AppText variant="caption" color={Colors.textMuted}>
              Minutes total
            </AppText>
          </View>
        </View>
        <View style={styles.overviewFooter}>
          <AppText variant="caption" color={Colors.textSecondary}>
            {totalCompleted > 0
              ? `${totalCompleted} of ${totalLessons} lessons completed on this device`
              : `${totalLessons} lessons across beginner and intermediate tracks`}
          </AppText>
          {totalCompleted > 0 ? (
            <Badge label="In progress" tone="teal" />
          ) : (
            <Badge label="No account needed" tone="neutral" />
          )}
        </View>
      </Card>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}>
        {levels.map((item) => {
          const active = level === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setLevel(item)}
              style={({ pressed }) => [
                styles.filterChip,
                active && styles.filterChipActive,
                pressed && { opacity: 0.75 },
              ]}>
              <AppText
                variant="smallStrong"
                color={active ? Colors.teal : Colors.textSecondary}>
                {item === 'All' ? 'All courses' : item}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.listHeader}>
        <AppText variant="h2">{level === 'All' ? 'Course library' : `${level} courses`}</AppText>
        <AppText variant="caption" color={Colors.textMuted}>
          {filtered.length} {filtered.length === 1 ? 'course' : 'courses'}
        </AppText>
      </View>

      <View style={styles.courseList}>
        {filtered.map((course) => (
          <CourseCard
            key={course.slug}
            course={course}
            completedLessons={completedCount(course.slug, course.lessonCount)}
            onPress={() =>
              router.push({ pathname: '/course/[slug]', params: { slug: course.slug } })
            }
          />
        ))}
      </View>

      <LinearGradient
        colors={['rgba(59, 130, 246, 0.20)', 'rgba(20, 184, 166, 0.10)', 'rgba(14, 23, 41, 0.98)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.academyCard}>
        <View style={styles.academyHeader}>
          <View style={styles.academyIcon}>
            <GraduationCap color="#5EEAD4" size={22} />
          </View>
          {menteeSignedIn ? <Badge label="Mentee signed in" tone="positive" /> : null}
        </View>
        <AppText variant="h2">Go further with the Academy</AppText>
        <AppText variant="small" color={Colors.textSecondary}>
          Mentee accounts unlock advanced lessons inside the app and the full academy experience on
          the website. Enrolment, payments and the mentee dashboard stay on the website for now.
        </AppText>
        <View style={styles.academyActions}>
          {!menteeSignedIn ? (
            <Button
              title="Mentee sign in"
              onPress={() =>
                router.push({ pathname: '/login', params: { group: 'mentee' } })
              }
              style={styles.academyButton}
            />
          ) : null}
          <Button
            title="Open Academy on website"
            variant="secondary"
            onPress={() => openExternal(siteUrl('/academy'))}
            style={styles.academyButton}
          />
        </View>
        <AppText variant="caption" color={Colors.textMuted}>
          Enrolled mentees can also open the dashboard and book coaching sessions from Account.
        </AppText>
      </LinearGradient>
    </Screen>
  );
}

const styles = StyleSheet.create({
  overviewCard: {
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  overviewItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  overviewDivider: {
    width: 1,
    height: 54,
    backgroundColor: Colors.border,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
    marginBottom: 2,
  },
  overviewFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.md,
  },
  filterRow: {
    gap: Spacing.sm,
    paddingTop: Spacing.lg,
    paddingBottom: 2,
  },
  filterChip: {
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  filterChipActive: {
    borderColor: 'rgba(20, 184, 166, 0.55)',
    backgroundColor: Colors.tealSoft,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  courseList: {
    gap: Spacing.sm + 2,
  },
  academyCard: {
    marginTop: Spacing.xl,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 166, 0.26)',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  academyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  academyIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20, 184, 166, 0.16)',
  },
  academyActions: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  academyButton: {
    alignSelf: 'flex-start',
  },
});
