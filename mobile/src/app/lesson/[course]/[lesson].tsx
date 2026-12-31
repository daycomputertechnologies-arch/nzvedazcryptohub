import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  ExternalLink,
  Info,
  Lock,
  SearchX,
  TriangleAlert,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { StackHeader } from '@/components/ui/Headers';
import { Screen } from '@/components/ui/Screen';
import { EmptyView } from '@/components/ui/StateViews';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { getCourse, getLesson, getLessonNeighbours } from '@/content/learn';
import type { LessonBlock, QuizQuestion } from '@/content/learn/types';
import { siteUrl } from '@/lib/api';
import { isConfirmedSession, useAuth } from '@/lib/auth/context';
import { openExternal } from '@/lib/openExternal';
import { useProgress } from '@/lib/progress';

function LessonBlockView({ block }: { block: LessonBlock }) {
  if (block.type === 'heading') {
    return (
      <AppText variant="h2" style={styles.blockHeading}>
        {block.text}
      </AppText>
    );
  }

  if (block.type === 'paragraph') {
    return (
      <AppText variant="body" color="#CBD5E1" style={styles.paragraph}>
        {block.text}
      </AppText>
    );
  }

  if (block.type === 'list') {
    return (
      <View style={styles.list}>
        {block.items.map((item, index) => (
          <View key={index} style={styles.listItem}>
            <View style={styles.bullet} />
            <AppText variant="body" color="#CBD5E1" style={styles.listText}>
              {item}
            </AppText>
          </View>
        ))}
      </View>
    );
  }

  const warning = block.tone === 'warning';
  const iconColor = warning ? Colors.warning : '#93C5FD';
  const bg = warning ? Colors.warningSoft : Colors.blueSoft;
  const border = warning ? Colors.warning : Colors.blue;
  const Icon = warning ? TriangleAlert : Info;

  return (
    <View style={[styles.callout, { backgroundColor: bg, borderLeftColor: border }]}>
      <View style={styles.calloutHeader}>
        <Icon color={iconColor} size={16} strokeWidth={2.2} />
        {block.title ? (
          <AppText variant="smallStrong" style={styles.calloutTitle}>
            {block.title}
          </AppText>
        ) : null}
      </View>
      <AppText variant="small" color={Colors.textSecondary}>
        {block.text}
      </AppText>
    </View>
  );
}

type QuizCardProps = {
  questions: QuizQuestion[];
  answers: Record<number, number>;
  onAnswer: (questionIndex: number, optionIndex: number) => void;
};

function QuizCard({ questions, answers, onAnswer }: QuizCardProps) {
  const answeredCount = questions.filter((_, index) => answers[index] !== undefined).length;

  return (
    <Card style={styles.quizCard}>
      <View style={styles.quizHeader}>
        <View style={styles.quizTitleWrap}>
          <AppText variant="h2">Quick check</AppText>
          <AppText variant="small" color={Colors.textSecondary}>
            Choose an answer to see instant feedback.
          </AppText>
        </View>
        <Badge
          label={`${answeredCount}/${questions.length} answered`}
          tone={answeredCount === questions.length ? 'positive' : 'blue'}
        />
      </View>

      {questions.map((question, questionIndex) => {
        const selected = answers[questionIndex];
        const answered = selected !== undefined;
        return (
          <View key={questionIndex} style={styles.question}>
            <AppText variant="bodyStrong">
              {questionIndex + 1}. {question.question}
            </AppText>
            <View style={styles.options}>
              {question.options.map((option, optionIndex) => {
                const isSelected = selected === optionIndex;
                const isCorrect = optionIndex === question.answer;
                const showCorrect = answered && isCorrect;
                const showWrong = answered && isSelected && !isCorrect;
                const dimmed = answered && !isSelected && !isCorrect;
                return (
                  <Pressable
                    key={optionIndex}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected, disabled: answered }}
                    disabled={answered}
                    onPress={() => onAnswer(questionIndex, optionIndex)}
                    style={({ pressed }) => [
                      styles.option,
                      showCorrect && styles.optionCorrect,
                      showWrong && styles.optionWrong,
                      dimmed && styles.optionDim,
                      pressed && !answered && { opacity: 0.78 },
                    ]}>
                    <View
                      style={[
                        styles.optionLetter,
                        showCorrect && styles.optionLetterCorrect,
                        showWrong && styles.optionLetterWrong,
                      ]}>
                      <AppText
                        variant="caption"
                        color={
                          showCorrect ? '#86EFAC' : showWrong ? '#FDA4AF' : Colors.textSecondary
                        }
                        style={styles.optionLetterText}>
                        {String.fromCharCode(65 + optionIndex)}
                      </AppText>
                    </View>
                    <AppText
                      variant="small"
                      color={showCorrect ? '#BBF7D0' : showWrong ? '#FECDD3' : Colors.text}
                      style={styles.optionText}>
                      {option}
                    </AppText>
                    {showCorrect ? (
                      <CircleCheck color={Colors.positive} size={19} />
                    ) : showWrong ? (
                      <CircleX color={Colors.negative} size={19} />
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
            {answered ? (
              <View
                style={[
                  styles.explanation,
                  selected === question.answer
                    ? styles.explanationCorrect
                    : styles.explanationWrong,
                ]}>
                <AppText
                  variant="caption"
                  color={selected === question.answer ? '#86EFAC' : '#FDA4AF'}
                  style={styles.explanationLabel}>
                  {selected === question.answer ? 'CORRECT' : 'NOT QUITE'}
                </AppText>
                <AppText variant="small" color={Colors.textSecondary}>
                  {question.explanation}
                </AppText>
              </View>
            ) : null}
          </View>
        );
      })}
    </Card>
  );
}

export default function LessonScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ course: string; lesson: string }>();
  const courseSlug = typeof params.course === 'string' ? params.course : '';
  const lessonSlug = typeof params.lesson === 'string' ? params.lesson : '';
  const course = getCourse(courseSlug);
  const lesson = course ? getLesson(courseSlug, lessonSlug) : undefined;
  const { sessions } = useAuth();
  const { isComplete, toggleLesson } = useProgress();
  const quizKey = `${courseSlug}/${lessonSlug}`;
  const [quizState, setQuizState] = useState<{
    key: string;
    answers: Record<number, number>;
  }>({ key: quizKey, answers: {} });
  const answers = quizState.key === quizKey ? quizState.answers : {};

  const menteeUnlocked = isConfirmedSession(sessions.mentee);

  if (!course || !lesson) {
    return (
      <Screen edges={['top', 'bottom']}>
        <StackHeader title="Lesson" />
        <EmptyView
          icon={<SearchX color={Colors.textMuted} size={22} />}
          title="Lesson not found"
          message="That lesson may have moved or the link is incomplete."
          action={
            <Button
              title="Browse courses"
              variant="secondary"
              size="sm"
              onPress={() => router.replace('/learn')}
            />
          }
        />
      </Screen>
    );
  }

  if (lesson.access === 'mentee' && !menteeUnlocked) {
    return (
      <Screen edges={['top', 'bottom']}>
        <StackHeader title={course.title} subtitle="Mentee lesson" />
        <Card style={styles.lockCard}>
          <View style={styles.lockIcon}>
            <Lock color="#93C5FD" size={24} />
          </View>
          <Badge label="Mentee lesson" tone="blue" />
          <AppText variant="h2" align="center">
            {lesson.title}
          </AppText>
          <AppText variant="body" color={Colors.textSecondary} align="center">
            {lesson.summary}
          </AppText>
          <AppText variant="small" color={Colors.textMuted} align="center">
            This lesson is part of the mentee track. Sign in with an enrolled Mentee account to
            read it in the app, or open the course on the website.
          </AppText>
          <View style={styles.lockActions}>
            <Button
              title="Mentee sign in"
              fullWidth
              onPress={() =>
                router.push({
                  pathname: '/login',
                  params: {
                    group: 'mentee',
                    next: `/lesson/${course.slug}/${lesson.slug}`,
                  },
                })
              }
            />
            <Button
              title="Open on website"
              variant="secondary"
              icon={ExternalLink}
              iconPosition="right"
              fullWidth
              onPress={() => openExternal(siteUrl(`/learn/${course.slug}/${lesson.slug}`))}
            />
            <Button
              title={`Back to ${course.title}`}
              variant="ghost"
              onPress={() =>
                router.replace({ pathname: '/course/[slug]', params: { slug: course.slug } })
              }
            />
          </View>
        </Card>
      </Screen>
    );
  }

  const index = course.lessons.findIndex((item) => item.slug === lesson.slug);
  const neighbours = getLessonNeighbours(course, lesson.slug);
  const complete = isComplete(course.slug, lesson.slug);
  const hasQuiz = Boolean(lesson.quiz && lesson.quiz.length > 0);

  const handleAnswer = (questionIndex: number, optionIndex: number) => {
    setQuizState((previous) => {
      const base = previous.key === quizKey ? previous.answers : {};
      return { key: quizKey, answers: { ...base, [questionIndex]: optionIndex } };
    });
  };

  const goToLesson = (targetSlug: string) => {
    router.replace({
      pathname: '/lesson/[course]/[lesson]',
      params: { course: course.slug, lesson: targetSlug },
    });
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <StackHeader
        title={course.title}
        subtitle={`Lesson ${index + 1} of ${course.lessons.length} · ${course.level}`}
      />

      <View style={styles.articleHeader}>
        <View style={styles.badgeRow}>
          <Badge
            label={lesson.access === 'mentee' ? 'Mentee lesson' : 'Free lesson'}
            tone={lesson.access === 'mentee' ? 'blue' : 'teal'}
          />
          <Badge label={`${lesson.estimatedMinutes} min read`} tone="neutral" />
        </View>
        <AppText variant="h1">{lesson.title}</AppText>
        <AppText variant="body" color={Colors.textSecondary}>
          {lesson.summary}
        </AppText>
        <View style={styles.articleMeta}>
          <Clock color={Colors.textMuted} size={14} />
          <AppText variant="caption" color={Colors.textMuted}>
            About {lesson.estimatedMinutes} minutes
          </AppText>
          {complete ? (
            <>
              <View style={styles.metaDot} />
              <CheckCircle2 color={Colors.teal} size={14} />
              <AppText variant="caption" color={Colors.teal} style={styles.completedMeta}>
                Completed
              </AppText>
            </>
          ) : null}
        </View>
      </View>

      <View style={styles.articleBody}>
        {lesson.blocks.map((block, blockIndex) => (
          <LessonBlockView key={blockIndex} block={block} />
        ))}
      </View>

      {hasQuiz && lesson.quiz ? (
        <View style={styles.quizSection}>
          <QuizCard questions={lesson.quiz} answers={answers} onAnswer={handleAnswer} />
        </View>
      ) : null}

      <Card style={styles.completeCard}>
        <View style={styles.completeRow}>
          <View style={[styles.completeIcon, complete && styles.completeIconDone]}>
            {complete ? (
              <Check color={Colors.teal} size={20} strokeWidth={2.6} />
            ) : (
              <BookOpen color={Colors.textSecondary} size={20} />
            )}
          </View>
          <View style={styles.completeText}>
            <AppText variant="h3">
              {complete ? 'Lesson completed' : 'Finished this lesson?'}
            </AppText>
            <AppText variant="small" color={Colors.textSecondary}>
              {complete
                ? 'Saved to your progress on this device.'
                : 'Mark it complete to track your progress through the course.'}
            </AppText>
          </View>
        </View>
        <Button
          title={complete ? 'Completed · tap to undo' : 'Mark lesson complete'}
          variant={complete ? 'secondary' : 'primary'}
          icon={complete ? Check : CheckCircle2}
          onPress={() => toggleLesson(course.slug, lesson.slug)}
          fullWidth
        />
      </Card>

      <View style={styles.navRow}>
        <Button
          title="Previous"
          variant="secondary"
          icon={ChevronLeft}
          disabled={!neighbours.previous}
          onPress={() => {
            if (neighbours.previous) goToLesson(neighbours.previous.slug);
          }}
          style={styles.navButton}
        />
        <Button
          title={neighbours.next ? 'Next lesson' : 'Back to course'}
          variant={neighbours.next ? 'primary' : 'secondary'}
          icon={neighbours.next ? ChevronRight : BookOpen}
          iconPosition="right"
          onPress={() => {
            if (neighbours.next) {
              goToLesson(neighbours.next.slug);
            } else {
              router.replace({ pathname: '/course/[slug]', params: { slug: course.slug } });
            }
          }}
          style={styles.navButton}
        />
      </View>

      <AppText variant="caption" color={Colors.textMuted} align="center" style={styles.disclaimer}>
        Educational content only. Not financial advice.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lockCard: {
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.xl,
    marginTop: Spacing.md,
  },
  lockIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.blueSoft,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
  },
  lockActions: {
    alignSelf: 'stretch',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  articleHeader: {
    gap: Spacing.sm,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: Colors.textMuted,
    marginHorizontal: 2,
  },
  completedMeta: {
    fontFamily: 'Poppins_600SemiBold',
  },
  articleBody: {
    paddingTop: Spacing.lg,
    gap: Spacing.md,
  },
  paragraph: {
    fontSize: 15.5,
    lineHeight: 25,
  },
  blockHeading: {
    marginTop: Spacing.sm,
  },
  list: {
    gap: Spacing.sm,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.teal,
    marginTop: 9,
  },
  listText: {
    flex: 1,
  },
  callout: {
    borderLeftWidth: 3,
    borderRadius: Radius.md,
    padding: Spacing.md + 2,
    gap: Spacing.sm,
  },
  calloutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  calloutTitle: {
    flex: 1,
  },
  quizSection: {
    marginTop: Spacing.xl,
  },
  quizCard: {
    gap: Spacing.lg,
  },
  quizHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  quizTitleWrap: {
    flex: 1,
    gap: 2,
  },
  question: {
    gap: Spacing.sm + 2,
  },
  options: {
    gap: Spacing.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bgElevated,
  },
  optionCorrect: {
    borderColor: 'rgba(34, 197, 94, 0.6)',
    backgroundColor: Colors.positiveSoft,
  },
  optionWrong: {
    borderColor: 'rgba(244, 63, 94, 0.6)',
    backgroundColor: Colors.negativeSoft,
  },
  optionDim: {
    opacity: 0.55,
  },
  optionLetter: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  optionLetterCorrect: {
    backgroundColor: 'rgba(34, 197, 94, 0.2)',
  },
  optionLetterWrong: {
    backgroundColor: 'rgba(244, 63, 94, 0.2)',
  },
  optionLetterText: {
    fontFamily: 'Poppins_600SemiBold',
  },
  optionText: {
    flex: 1,
  },
  explanation: {
    borderRadius: Radius.md,
    borderLeftWidth: 3,
    padding: Spacing.md,
    gap: 4,
  },
  explanationCorrect: {
    backgroundColor: Colors.positiveSoft,
    borderLeftColor: Colors.positive,
  },
  explanationWrong: {
    backgroundColor: Colors.negativeSoft,
    borderLeftColor: Colors.negative,
  },
  explanationLabel: {
    fontFamily: 'Poppins_600SemiBold',
    letterSpacing: 0.8,
  },
  completeCard: {
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  completeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  completeIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface2,
  },
  completeIconDone: {
    backgroundColor: Colors.tealSoft,
  },
  completeText: {
    flex: 1,
    gap: 2,
  },
  navRow: {
    flexDirection: 'row',
    gap: Spacing.sm + 2,
    marginTop: Spacing.lg,
  },
  navButton: {
    flex: 1,
    paddingHorizontal: Spacing.sm,
  },
  disclaimer: {
    marginTop: Spacing.lg,
  },
});
