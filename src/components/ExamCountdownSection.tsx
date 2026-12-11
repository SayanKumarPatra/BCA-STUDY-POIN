import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, CheckCircle2, Calendar, Clock, BookOpen, Layers } from 'lucide-react';
import {
  BCA_3RD_SEM_EXAM_SCHEDULE_2026,
  computeExamScheduleSnapshot,
} from '../constants/examSchedule';

function padTwo(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

function formatCompactNextDate(fullDateDisplay: string, day: string): string {
  // Converts "15 December 2026" + "Tuesday" -> "15 Dec, 2026 (Tue)"
  const shortDay = day.slice(0, 3);
  const parts = fullDateDisplay.split(' ');
  if (parts.length === 3) {
    return `${parts[0]} ${parts[1].slice(0, 3)}, ${parts[2]} (${shortDay})`;
  }
  return `${fullDateDisplay} (${shortDay})`;
}

interface FlipClockCardProps {
  value: string;
  label: string;
}

const FlipClockCard: React.FC<FlipClockCardProps> = ({ value, label }) => {
  const prevValueRef = useRef<string>(value);
  const [previousValue, setPreviousValue] = useState<string>(value);
  const [flipTick, setFlipTick] = useState<number>(0);

  useEffect(() => {
    if (value !== prevValueRef.current) {
      setPreviousValue(prevValueRef.current);
      prevValueRef.current = value;
      setFlipTick((t) => t + 1);
    }
  }, [value]);

  const isFlipping = flipTick > 0;

  return (
    <div className="rounded-lg bg-white border border-neutral-200/90 shadow-[0_3px_10px_rgba(0,0,0,0.08)] overflow-hidden select-none">
      {/* Split-Flap Red Digit Window */}
      <div className="flip-clock-stage relative h-[46px] sm:h-[58px] bg-[#B80D27] text-white overflow-hidden">
        {/* Static Upper Half (Shows New Value underneath folding flap) */}
        <div className="absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#E11D48] to-[#C8102E]">
          <span className="h-[46px] sm:h-[58px] w-full flex items-center justify-center text-[22px] sm:text-[28px] font-black tracking-tight tabular-nums leading-none">
            {value}
          </span>
        </div>

        {/* Static Lower Half (Shows Previous Value while flipping, or Current Value at rest) */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#B80D27] to-[#9E0B22]">
          <span className="h-[46px] sm:h-[58px] w-full flex items-center justify-center -translate-y-1/2 text-[22px] sm:text-[28px] font-black tracking-tight tabular-nums leading-none">
            {value}
          </span>
        </div>

        {/* Animated Split Flaps (Triggered ONLY when this unit's value updates) */}
        {isFlipping && (
          <React.Fragment key={flipTick}>
            <div
              aria-hidden="true"
              className="flip-flap-top absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#E11D48] to-[#C8102E] z-10"
            >
              <span className="h-[46px] sm:h-[58px] w-full flex items-center justify-center text-[22px] sm:text-[28px] font-black tracking-tight tabular-nums leading-none">
                {previousValue}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="flip-flap-bottom absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#B80D27] to-[#9E0B22] z-10"
            >
              <span className="h-[46px] sm:h-[58px] w-full flex items-center justify-center -translate-y-1/2 text-[22px] sm:text-[28px] font-black tracking-tight tabular-nums leading-none">
                {value}
              </span>
            </div>
          </React.Fragment>
        )}

        {/* Center Horizontal Split Seam & Side Hinge Pins */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-black/35 z-20 pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3.5px] h-[8px] rounded-r-xs bg-white/80 border-y border-r border-black/25 z-20 pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute right-0 top-1/2 -translate-y-1/2 w-[3.5px] h-[8px] rounded-l-xs bg-white/80 border-y border-l border-black/25 z-20 pointer-events-none"
        />
      </div>

      {/* Bottom Clean White Label Bar */}
      <div className="bg-white py-1 px-1 text-center border-t border-neutral-100">
        <span className="block text-[10px] sm:text-[11px] font-extrabold text-[#111111] tracking-tight leading-none">
          {label}
        </span>
      </div>
    </div>
  );
};

export const ExamCountdownSection: React.FC = () => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [isMobileScheduleOpen, setIsMobileScheduleOpen] = useState<boolean>(false);

  const snapshot = useMemo(() => computeExamScheduleSnapshot(nowMs), [nowMs]);

  useEffect(() => {
    if (snapshot.allCompleted) return;

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [snapshot.allCompleted]);

  const countdownUnits = [
    { label: 'Days', value: padTwo(snapshot.countdown.days) },
    { label: 'Hours', value: padTwo(snapshot.countdown.hours) },
    { label: 'Minutes', value: padTwo(snapshot.countdown.minutes) },
    { label: 'Seconds', value: padTwo(snapshot.countdown.seconds) },
  ];

  return (
    <section
      aria-label="BCA 3rd Semester External Examination 2026 Countdown and Schedule"
      className="w-full max-w-5xl mx-auto pt-2 pb-1.5 sm:pt-3 sm:pb-2 space-y-2.5"
    >
      {/* 1. Soft Light-Pink Top Examination Banner */}
      <div className="relative overflow-hidden rounded-xl border border-red-200/85 bg-gradient-to-r from-[#FFF5F6] via-[#FFF1F2] to-[#FFE4E6] px-3 py-2.5 sm:px-4 sm:py-3 shadow-[0_2px_8px_rgba(185,28,28,0.06)]">
        {/* Subtle Decorative Bottom-Right Curve */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 -right-6 w-36 h-6 bg-gradient-to-r from-[#C8102E] to-[#9E0B22] rounded-tl-full opacity-90"
        />

        <div className="relative flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 text-[#C8102E]">
              <Calendar className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[14.5px] sm:text-lg font-extrabold tracking-tight text-[#B80D27] leading-tight truncate">
                BCA 3rd Semester
              </h1>
              <p className="text-[11.5px] sm:text-[13px] font-bold text-[#1A1A1A] leading-tight mt-0.5 truncate">
                External Examination – 2026
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span aria-hidden="true" className="w-px h-7 bg-red-200/90" />
            <div className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg bg-white border border-red-200/80 shadow-xs">
              <Clock className="w-3.5 h-3.5 text-[#C8102E] shrink-0" aria-hidden="true" />
              <span className="text-[10.5px] sm:text-xs font-extrabold text-[#B80D27] whitespace-nowrap tabular-nums">
                IST (11:00 AM)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Dynamic Automatic Status Zone: Flip Clock Countdown | Exam Starts Today | All Completed */}
      <div className="space-y-2.5">
        {snapshot.displayMode === 'all-completed' ? (
          /* STATE 4: ALL EXAMINATIONS COMPLETED */
          <div className="rounded-xl border border-red-200 bg-[#FFF5F6] px-3.5 py-3.5 text-center shadow-xs">
            <div className="inline-flex items-center justify-center gap-2 text-[#B80D27]">
              <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden="true" />
              <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#111111]">
                ALL EXAMINATIONS COMPLETED!
              </span>
            </div>
            <p className="mt-1 text-[11px] sm:text-xs font-semibold text-neutral-700">
              All 6 papers of BCA 3rd Semester External Examination 2026 have concluded. Best wishes for your results!
            </p>
          </div>
        ) : snapshot.displayMode === 'exam-starts-today' && snapshot.activeExamDayItem ? (
          /* STATE 2: EXAM STARTS TODAY */
          <div className="rounded-xl border-2 border-[#B80D27] bg-[#FFF1F2] px-3 py-3 sm:px-4 sm:py-3.5 text-center exam-row-live-blink">
            <div className="inline-block px-2.5 py-0.5 rounded-md bg-[#B80D27] text-white text-[11px] sm:text-xs font-extrabold tracking-wider uppercase">
              EXAM STARTS TODAY!
            </div>
            <h2 className="mt-1.5 text-sm sm:text-base font-extrabold text-[#111111] leading-snug">
              {snapshot.activeExamDayItem.subject}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-bold text-[#111111]">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#B80D27] shrink-0" aria-hidden="true" />
                <span className="tabular-nums">
                  {snapshot.activeExamDayItem.fullDateDisplay}, {snapshot.activeExamDayItem.day}
                </span>
              </span>
              <span className="text-neutral-400" aria-hidden="true">·</span>
              <span className="text-[#B80D27] font-extrabold">
                Paper Code: {snapshot.activeExamDayItem.paperCode}
              </span>
              <span className="text-neutral-400" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#B80D27] tabular-nums whitespace-nowrap">
                <Clock className="w-3.5 h-3.5 text-[#B80D27] shrink-0" aria-hidden="true" />
                <span>{snapshot.activeExamDayItem.timeDisplay} (IST)</span>
              </span>
            </div>
          </div>
        ) : (
          /* STATE 1 & STATE 3: LIVE SPLIT-FLAP FLIP CLOCK COUNTDOWN */
          <div className="flex flex-col items-center gap-2.5">
            {/* Centered Divider Header */}
            <div className="w-full max-w-[330px] sm:max-w-[390px] flex items-center gap-2.5">
              <span aria-hidden="true" className="h-px flex-1 bg-red-200/90" />
              <div className="inline-flex items-center gap-1.5 text-[12px] sm:text-[13px] font-extrabold text-[#9E0B22] whitespace-nowrap">
                <Clock className="w-3.5 h-3.5 text-[#C8102E] shrink-0" aria-hidden="true" />
                <span>Next Exam Starts In</span>
              </div>
              <span aria-hidden="true" className="h-px flex-1 bg-red-200/90" />
            </div>

            {/* 4 Compact Realistic Split-Flap Flip Clock Cards */}
            <div
              className="grid grid-cols-4 gap-2 sm:gap-3 w-full max-w-[320px] sm:max-w-[380px]"
              role="timer"
              aria-live="off"
              aria-label="Time remaining until next examination"
            >
              {countdownUnits.map((unit) => (
                <FlipClockCard key={unit.label} value={unit.value} label={unit.label} />
              ))}
            </div>

            {/* Compact Next Exam Information Bar */}
            {snapshot.countdownTarget && (
              <div className="w-full rounded-xl border border-red-100 bg-white px-2.5 py-2 shadow-[0_1px_5px_rgba(0,0,0,0.04)]">
                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-1.5 text-[10.5px] sm:text-xs">
                  {/* Date */}
                  <div className="inline-flex items-center gap-1.5 min-w-0">
                    <Calendar className="w-3.5 h-3.5 text-[#C8102E] shrink-0" aria-hidden="true" />
                    <span className="font-bold text-[#111111] whitespace-nowrap">
                      Next Exam:{' '}
                      <span className="text-[#B80D27] font-extrabold tabular-nums">
                        {formatCompactNextDate(
                          snapshot.countdownTarget.fullDateDisplay,
                          snapshot.countdownTarget.day
                        )}
                      </span>
                    </span>
                  </div>

                  <span aria-hidden="true" className="hidden sm:block w-px h-5 bg-red-200/80 shrink-0" />

                  {/* Paper Code & Subject */}
                  <div className="inline-flex items-center gap-1.5 min-w-0">
                    <Layers className="w-3.5 h-3.5 text-[#C8102E] shrink-0" aria-hidden="true" />
                    <div className="leading-tight min-w-0">
                      <span className="font-extrabold text-[#111111] mr-1 sm:block sm:mr-0">
                        {snapshot.countdownTarget.paperCode}
                      </span>
                      <span className="font-bold text-neutral-700 truncate">
                        {snapshot.countdownTarget.subject}
                      </span>
                    </div>
                  </div>

                  <span aria-hidden="true" className="hidden sm:block w-px h-5 bg-red-200/80 shrink-0" />

                  {/* Exam Time */}
                  <div className="inline-flex items-center gap-1 shrink-0">
                    <Clock className="w-3.5 h-3.5 text-[#C8102E] shrink-0" aria-hidden="true" />
                    <span className="font-extrabold text-[#111111] tabular-nums whitespace-nowrap">
                      {snapshot.countdownTarget.timeDisplay}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Collapsible Accordion Examination Schedule (Collapsed by Default on Mobile) */}
      <div>
        {/* Mobile Accordion Trigger Button */}
        <button
          type="button"
          onClick={() => setIsMobileScheduleOpen((prev) => !prev)}
          aria-expanded={isMobileScheduleOpen}
          aria-controls="exam-schedule-table-panel"
          className="md:hidden w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-red-200/90 bg-gradient-to-r from-[#FFF5F6] to-[#FFF1F2] hover:bg-red-50 active:bg-red-100/70 shadow-[0_1px_4px_rgba(185,28,28,0.05)] transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#B80D27]"
        >
          <span className="inline-flex items-center gap-2 text-[13px] font-extrabold tracking-tight text-[#111111]">
            <BookOpen className="w-4 h-4 text-[#C8102E] shrink-0" aria-hidden="true" />
            <span>
              Examination Schedule <span className="text-[#C8102E]">(2026)</span>
            </span>
          </span>
          <ChevronDown
            aria-hidden="true"
            className={`w-4 h-4 text-[#C8102E] shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none ${
              isMobileScheduleOpen ? 'rotate-180' : 'rotate-0'
            }`}
          />
        </button>

        {/* Desktop Header */}
        <div className="hidden md:flex items-center justify-between gap-2 px-3 py-2 rounded-t-xl border border-b-0 border-red-200/90 bg-[#FFF5F6]">
          <h2 className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-[#111111]">
            <BookOpen className="w-4 h-4 text-[#C8102E] shrink-0" aria-hidden="true" />
            <span>
              Examination Schedule <span className="text-[#C8102E]">(2026)</span>
            </span>
          </h2>
          <span className="text-[11px] font-bold text-neutral-600">
            Time: 11:00 AM (IST) · 6 Papers
          </span>
        </div>

        {/* Smooth Expand/Collapse Schedule Panel */}
        <div
          id="exam-schedule-table-panel"
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none md:block ${
            isMobileScheduleOpen
              ? 'grid-rows-[1fr] opacity-100 mt-2 md:mt-0'
              : 'grid-rows-[0fr] opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto'
          }`}
        >
          <div className="overflow-hidden md:overflow-visible">
            <div className="overflow-x-auto rounded-xl md:rounded-t-none border border-red-200/80 shadow-xs bg-white">
              <table className="w-full min-w-[540px] border-collapse text-left bg-white">
                <thead>
                  <tr className="bg-[#9E0B22] text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide">
                    <th scope="col" className="py-2 px-2 whitespace-nowrap w-10 text-center">
                      Sl. No.
                    </th>
                    <th scope="col" className="py-2 px-2 whitespace-nowrap">
                      Date
                    </th>
                    <th scope="col" className="py-2 px-2 whitespace-nowrap">
                      Day
                    </th>
                    <th scope="col" className="py-2 px-2 whitespace-nowrap">
                      Paper Code
                    </th>
                    <th scope="col" className="py-2 px-2">
                      Subject
                    </th>
                    <th scope="col" className="py-2 px-2 whitespace-nowrap text-right">
                      Marks (Total)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 text-[11px] sm:text-xs">
                  {BCA_3RD_SEM_EXAM_SCHEDULE_2026.map((exam) => {
                    const status = snapshot.statuses[exam.slNo];
                    const isAnimated = snapshot.animatedRowSlNo === exam.slNo;
                    const isExamDay = status === 'exam-day';
                    const isNextExam = status === 'next-exam';
                    const isCompleted = status === 'completed';

                    const rowClass = isExamDay
                      ? `bg-red-50 text-black font-bold ${isAnimated ? 'exam-row-live-blink' : ''}`
                      : isNextExam
                      ? `bg-red-50/75 text-black ${isAnimated ? 'exam-row-next-pulse' : ''}`
                      : isCompleted
                      ? 'bg-neutral-50 text-neutral-400'
                      : 'bg-white text-black';

                    return (
                      <tr
                        key={exam.slNo}
                        className={`transition-colors ${rowClass}`}
                        aria-current={isExamDay || isNextExam ? 'true' : undefined}
                      >
                        <td className="py-1.5 px-2 text-center font-bold tabular-nums align-top whitespace-nowrap">
                          {exam.slNo}
                        </td>
                        <td className="py-1.5 px-2 font-bold tabular-nums align-top whitespace-nowrap">
                          <div>{exam.dateDisplay}</div>
                          {isExamDay && (
                            <span className="inline-block mt-0.5 px-1.5 py-[1px] text-[9px] font-extrabold uppercase tracking-wider bg-[#9E0B22] text-white rounded">
                              EXAM STARTS TODAY
                            </span>
                          )}
                          {isNextExam && (
                            <span className="inline-block mt-0.5 px-1.5 py-[1px] text-[9px] font-extrabold uppercase tracking-wider border border-[#9E0B22] text-[#9E0B22] bg-white rounded">
                              NEXT EXAM
                            </span>
                          )}
                          {isCompleted && (
                            <span className="inline-block mt-0.5 text-[9px] font-bold uppercase tracking-wide text-neutral-500">
                              EXAM COMPLETED
                            </span>
                          )}
                        </td>
                        <td className="py-1.5 px-2 font-semibold align-top whitespace-nowrap">
                          {exam.day}
                        </td>
                        <td
                          className={`py-1.5 px-2 font-extrabold align-top whitespace-nowrap ${
                            isCompleted ? 'text-neutral-400' : 'text-[#9E0B22]'
                          }`}
                        >
                          {exam.paperCode}
                        </td>
                        <td className="py-1.5 px-2 font-bold leading-tight align-top min-w-[190px]">
                          {exam.subject}
                        </td>
                        <td
                          className={`py-1.5 px-2 text-right font-extrabold tabular-nums align-top whitespace-nowrap ${
                            isCompleted ? 'text-neutral-400' : 'text-[#9E0B22]'
                          }`}
                        >
                          {exam.totalMarks}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
