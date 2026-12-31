import { BookOpen, Clock } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import type { CourseSummary } from '@/content/learn/types';
import { AppText } from './ui/AppText';
import { Badge } from './ui/Badge';
import { PressableCard } from './ui/Card';

type CourseCardProps = {
  course: CourseSummary;
  completedLessons?: number;
  onPress: () => void;
};

export function CourseCard({ course, completedLessons = 0, onPress }: CourseCardProps) {
  const progress = course.lessonCount > 0 ? Math.min(1, completedLessons / course.lessonCount) : 0;

  return (
    <PressableCard onPress={onPress} style={styles.card} accessibilityLabel={`Open course ${course.title}`}>
      <View style={styles.topRow}>
        <Badge
          label={course.level}
          tone={course.level === 'Beginner' ? 'teal' : 'blue'}
        />
        {completedLessons > 0 ? (
          <AppText variant="caption" color={Colors.teal} style={styles.progressLabel}>
            {completedLessons}/{course.lessonCount} done
          </AppText>
        ) : null}
      </View>

      <AppText variant="h3">{course.title}</AppText>
      <AppText variant="small" color={Colors.textSecondary} numberOfLines={2}>
        {course.description}
      </AppText>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <BookOpen color={Colors.textMuted} size={14} />
          <AppText variant="caption" color={Colors.textMuted}>
            {course.lessonCount} lessons
          </AppText>
        </View>
        <View style={styles.metaItem}>
          <Clock color={Colors.textMuted} size={14} />
          <AppText variant="caption" color={Colors.textMuted}>
            {course.totalMinutes} min
          </AppText>
        </View>
        <AppText variant="caption" color={Colors.textMuted}>
          {course.publicLessonCount} free
        </AppText>
      </View>

      {completedLessons > 0 ? (
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
      ) : null}
    </PressableCard>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  progressLabel: {
    fontFamily: 'Poppins_600SemiBold',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.surface2,
    overflow: 'hidden',
    marginTop: 2,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.teal,
  },
});
