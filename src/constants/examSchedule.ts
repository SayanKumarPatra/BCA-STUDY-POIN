export interface ExamScheduleItem {
  slNo: number;
  dateDisplay: string;
  fullDateDisplay: string;
  istDate: string; // YYYY-MM-DD in Asia/Kolkata
  day: string;
  timeDisplay: string;
  startIsoIst: string; // Exact IST start timestamp
  endIsoIst: string; // Standard 3-hour external exam completion timestamp (IST)
  paperCode: string;
  subject: string;
  internalMarks: number;
  theoryMarks: number;
  totalMarks: number;
}

export type ExamRowStatus = 'completed' | 'exam-day' | 'next-exam' | 'upcoming';

export type ExamDisplayMode = 'countdown' | 'exam-starts-today' | 'all-completed';

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export interface ExamScheduleSnapshot {
  nowMs: number;
  todayIstDate: string;
  /** Primary display state for the banner section. */
  displayMode: ExamDisplayMode;
  /** The exam the countdown timer is actively counting down toward (always startMs > nowMs). */
  countdownTarget: ExamScheduleItem | null;
  /** Non-negative breakdown for countdownTarget. */
  countdown: CountdownParts;
  /** Exam currently scheduled for today (IST) before its scheduled completion time. */
  activeExamDayItem: ExamScheduleItem | null;
  /** Primary exam highlighted in the status/next-exam area. */
  highlightedCardExam: ExamScheduleItem | null;
  /** True only when the final exam is underway today before completion. */
  isFinalExamInProgress: boolean;
  /** True when all 6 examinations are completely finished. */
  allCompleted: boolean;
  /** Single row slNo that is permitted to animate (strictly at most 1 row at any time). */
  animatedRowSlNo: number | null;
  /** Map from slNo to computed status. */
  statuses: Record<number, ExamRowStatus>;
}

/**
 * Static frontend schedule configuration for BCA 3rd Semester External Examination – 2026.
 * Intentionally kept independent of any database or backend API.
 */
export const BCA_3RD_SEM_EXAM_SCHEDULE_2026: readonly ExamScheduleItem[] = [
  {
    slNo: 1,
    dateDisplay: '15.12.2026',
    fullDateDisplay: '15 December 2026',
    istDate: '2026-12-15',
    day: 'Tuesday',
    timeDisplay: '11:00 AM',
    startIsoIst: '2026-12-15T11:00:00+05:30',
    endIsoIst: '2026-12-15T14:00:00+05:30',
    paperCode: 'BCAMAJ-3',
    subject: 'Computer Architecture',
    internalMarks: 15,
    theoryMarks: 45,
    totalMarks: 60,
  },
  {
    slNo: 2,
    dateDisplay: '16.12.2026',
    fullDateDisplay: '16 December 2026',
    istDate: '2026-12-16',
    day: 'Wednesday',
    timeDisplay: '11:00 AM',
    startIsoIst: '2026-12-16T11:00:00+05:30',
    endIsoIst: '2026-12-16T14:00:00+05:30',
    paperCode: 'BCAMAJ-4',
    subject:
      'Fundamentals of AI, Fundamentals of Python, Python in Data Science, Python in ITES & IoT, Python Programming & Cyber Security',
    internalMarks: 15,
    theoryMarks: 45,
    totalMarks: 60,
  },
  {
    slNo: 3,
    dateDisplay: '17.12.2026',
    fullDateDisplay: '17 December 2026',
    istDate: '2026-12-17',
    day: 'Thursday',
    timeDisplay: '11:00 AM',
    startIsoIst: '2026-12-17T11:00:00+05:30',
    endIsoIst: '2026-12-17T14:00:00+05:30',
    paperCode: 'BCASEC-3',
    subject: 'Advance Database System',
    internalMarks: 15,
    theoryMarks: 30,
    totalMarks: 45,
  },
  {
    slNo: 4,
    dateDisplay: '18.12.2026',
    fullDateDisplay: '18 December 2026',
    istDate: '2026-12-18',
    day: 'Friday',
    timeDisplay: '11:00 AM',
    startIsoIst: '2026-12-18T11:00:00+05:30',
    endIsoIst: '2026-12-18T14:00:00+05:30',
    paperCode: 'COMMIN-3',
    subject: 'Business Environment',
    internalMarks: 15,
    theoryMarks: 45,
    totalMarks: 60,
  },
  {
    slNo: 5,
    dateDisplay: '21.12.2026',
    fullDateDisplay: '21 December 2026',
    istDate: '2026-12-21',
    day: 'Monday',
    timeDisplay: '11:00 AM',
    startIsoIst: '2026-12-21T11:00:00+05:30',
    endIsoIst: '2026-12-21T14:00:00+05:30',
    paperCode: 'BBAMDC-3',
    subject: 'Business Ethics & CSR',
    internalMarks: 15,
    theoryMarks: 30,
    totalMarks: 45,
  },
  {
    slNo: 6,
    dateDisplay: '22.12.2026',
    fullDateDisplay: '22 December 2026',
    istDate: '2026-12-22',
    day: 'Tuesday',
    timeDisplay: '11:00 AM',
    startIsoIst: '2026-12-22T11:00:00+05:30',
    endIsoIst: '2026-12-22T14:00:00+05:30',
    paperCode: 'AEC-3',
    subject: 'Prayogik Bangla: Path -2 / Ethical Literature & Basics of Indian Philosophy',
    internalMarks: 0,
    theoryMarks: 30,
    totalMarks: 30,
  },
] as const;

const IST_DATE_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function getIstDateString(timestampMs: number): string {
  return IST_DATE_FORMATTER.format(new Date(timestampMs));
}

export function getCountdownParts(targetMs: number, nowMs: number): CountdownParts {
  const diffMs = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

export function computeExamScheduleSnapshot(
  nowMs: number = Date.now(),
  schedule: readonly ExamScheduleItem[] = BCA_3RD_SEM_EXAM_SCHEDULE_2026
): ExamScheduleSnapshot {
  const todayIstDate = getIstDateString(nowMs);

  // Countdown always targets the earliest exam whose start time is strictly in the future
  const countdownTarget =
    schedule.find((exam) => Date.parse(exam.startIsoIst) > nowMs) ?? null;

  // Check if today (IST) has an exam that has not yet finished
  const activeExamDayItem =
    schedule.find(
      (exam) => exam.istDate === todayIstDate && nowMs < Date.parse(exam.endIsoIst)
    ) ?? null;

  const lastExam = schedule[schedule.length - 1];
  const lastExamEndMs = lastExam ? Date.parse(lastExam.endIsoIst) : 0;
  const allCompleted = nowMs >= lastExamEndMs;
  const isFinalExamInProgress = !allCompleted && !countdownTarget && Boolean(activeExamDayItem);

  const countdown: CountdownParts = countdownTarget
    ? getCountdownParts(Date.parse(countdownTarget.startIsoIst), nowMs)
    : { days: 0, hours: 0, minutes: 0, seconds: 0 };

  // Strictly at most ONE row is highlighted/animated at any point in time
  let animatedRowSlNo: number | null = null;
  if (activeExamDayItem) {
    animatedRowSlNo = activeExamDayItem.slNo;
  } else if (countdownTarget) {
    animatedRowSlNo = countdownTarget.slNo;
  }

  const statuses: Record<number, ExamRowStatus> = {};
  for (const exam of schedule) {
    const endMs = Date.parse(exam.endIsoIst);
    if (nowMs >= endMs) {
      statuses[exam.slNo] = 'completed';
    } else if (activeExamDayItem && activeExamDayItem.slNo === exam.slNo) {
      statuses[exam.slNo] = 'exam-day';
    } else if (!activeExamDayItem && countdownTarget && countdownTarget.slNo === exam.slNo) {
      statuses[exam.slNo] = 'next-exam';
    } else {
      statuses[exam.slNo] = 'upcoming';
    }
  }

  const displayMode: ExamDisplayMode = allCompleted
    ? 'all-completed'
    : activeExamDayItem
    ? 'exam-starts-today'
    : 'countdown';

  // Highlighted exam matches today's active exam on exam day, otherwise the upcoming countdown target
  const highlightedCardExam = activeExamDayItem ?? countdownTarget;

  return {
    nowMs,
    todayIstDate,
    displayMode,
    countdownTarget,
    countdown,
    activeExamDayItem,
    highlightedCardExam,
    isFinalExamInProgress,
    allCompleted,
    animatedRowSlNo,
    statuses,
  };
}
