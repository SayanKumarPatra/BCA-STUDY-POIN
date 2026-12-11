import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, CheckCircle2, Calendar, Clock, BookOpen } from 'lucide-react';
import {
  BCA_3RD_SEM_EXAM_SCHEDULE_2026,
  computeExamScheduleSnapshot,
} from '../constants/examSchedule';

function padTwo(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

function normalizeTimeDisplay(timeDisplay: string): string {
  // Formats "11:00 A.M." -> "11:00 AM"
  return timeDisplay.replace(/A\.M\./i, 'AM').replace(/P\.M\./i, 'PM');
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
    <div className="rounded-lg bg-white border border-neutral-200/90 shadow-[0_2px_8px_rgba(0,0,0,0.07)] overflow-hidden select-none">
      {/* Compact Split-Flap Red Digit Window */}
      <div className="flip-clock-stage relative h-[40px] sm:h-[50px] bg-[#B80D27] text-white overflow-hidden">
        {/* Static Upper Half */}
        <div className="absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#E11D48] to-[#C8102E]">
          <span className="h-[40px] sm:h-[50px] w-full flex items-center justify-center text-[20px] sm:text-[25px] font-black tracking-tight tabular-nums leading-none">
            {value}
          </span>
        </div>

        {/* Static Lower Half */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#B80D27] to-[#9E0B22]">
          <span className="h-[40px] sm:h-[50px] w-full flex items-center justify-center -translate-y-1/2 text-[20px] sm:text-[25px] font-black tracking-tight tabular-nums leading-none">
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
              <span className="h-[40px] sm:h-[50px] w-full flex items-center justify-center text-[20px] sm:text-[25px] font-black tracking-tight tabular-nums leading-none">
                {previousValue}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="flip-flap-bottom absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-gradient-to-b from-[#B80D27] to-[#9E0B22] z-10"
            >
              <span className="h-[40px] sm:h-[50px] w-full flex items-center justify-center -translate-y-1/2 text-[20px] sm:text-[25px] font-black tracking-tight tabular-nums leading-none">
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
          className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[7px] rounded-r-xs bg-white/80 border-y border-r border-black/25 z-20 pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute right-0 top-1/2 -translate-y-1/2 w-[3px] h-[7px] rounded-l-xs bg-white/80 border-y border-l border-black/25 z-20 pointer-events-none"
        />
      </div>

      {/* Bottom Clean White Label Bar */}
      <div className="bg-white py-0.5 px-1 text-center border-t border-neutral-100">
        <span className="block text-[9.5px] sm:text-[10.5px] font-extrabold text-[#111111] tracking-tight leading-tight">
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
      className="w-full max-w-5xl mx-auto pt-1.5 pb-1 sm:pt-2 sm:pb-1.5 space-y-1.5"
    >
      {/* 1. Compact Soft-Pink Top Exam Banner (NO IST Time Badge; "Next Exam Starts In" positioned right inside top zone) */}
      <div className="rounded-xl bg-gradient-to-b from-[#FFF5F6] to-[#FFF1F2]/75 px-3 py-2 sm:px-4 sm:py-2.5 space-y-2">
        {/* Top Heading + Upper "Next Exam Starts In" */}
        <div className="flex flex-col items-center text-center gap-0.5">
          <div className="inline-flex items-center justify-center gap-1.5">
            <Calendar className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#C8102E] shrink-0" aria-hidden="true" />
            <h1 className="text-[13px] sm:text-base font-extrabold tracking-tight leading-tight text-[#111111]">
              <span className="text-[#B80D27]">BCA 3rd Semester</span>{' '}
              <span>External Examination – 2026</span>
            </h1>
          </div>

          {snapshot.displayMode === 'countdown' && (
            <div className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-extrabold text-[#9E0B22] tracking-wide uppercase">
              <Clock className="w-3 h-3 text-[#C8102E] shrink-0" aria-hidden="true" />
              <span>Next Exam Starts In</span>
            </div>
          )}
        </div>

        {/* Dynamic Status Zone: Flip Clock Countdown | Exam Starts Today | All Completed */}
        {snapshot.displayMode === 'all-completed' ? (
          /* STATE 4: ALL EXAMINATIONS COMPLETED */
          <div className="py-1.5 text-center">
            <div className="inline-flex items-center justify-center gap-1.5 text-[#B80D27]">
              <CheckCircle2 className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
              <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#111111]">
                ALL EXAMINATIONS COMPLETED!
              </span>
            </div>
            <p className="mt-0.5 text-[11px] sm:text-xs font-semibold text-neutral-700">
              All 6 papers of BCA 3rd Semester External Examination 2026 have concluded. Best wishes for your results!
            </p>
          </div>
        ) : snapshot.displayMode === 'exam-starts-today' && snapshot.activeExamDayItem ? (
          /* STATE 2: EXAM STARTS TODAY */
          <div className="rounded-lg border border-[#B80D27]/70 bg-white px-2.5 py-2 text-center exam-row-live-blink">
            <div className="inline-block px-2 py-0.5 rounded bg-[#B80D27] text-white text-[10.5px] sm:text-xs font-extrabold tracking-wider uppercase">
              EXAM STARTS TODAY!
            </div>
            <h2 className="mt-1 text-xs sm:text-sm font-extrabold text-[#111111] leading-snug">
              {snapshot.activeExamDayItem.subject}
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-bold text-[#111111]">
              <span className="tabular-nums">
                {snapshot.activeExamDayItem.fullDateDisplay} ({snapshot.activeExamDayItem.day})
              </span>
              <span className="text-neutral-400" aria-hidden="true">·</span>
              <span className="text-[#B80D27] font-extrabold">
                Paper Code: {snapshot.activeExamDayItem.paperCode}
              </span>
              <span className="text-neutral-400" aria-hidden="true">·</span>
              <span className="text-[#111111] tabular-nums whitespace-nowrap">
                Time: <span className="text-[#B80D27] font-extrabold">{normalizeTimeDisplay(snapshot.activeExamDayItem.timeDisplay)}</span>
              </span>
            </div>
          </div>
        ) : (
          /* STATE 1 & STATE 3: COMPACT 4-CARD FLIP CLOCK + BORDERLESS NEXT EXAM INFO */
          <div className="flex flex-col items-center gap-1.5">
            {/* 4 Compact Side-by-Side Flip Animation Cards */}
            <div
              className="grid grid-cols-4 gap-1.5 sm:gap-2.5 w-full max-w-[290px] sm:max-w-[350px]"
              role="timer"
              aria-live="off"
              aria-label="Time remaining until next examination"
            >
              {countdownUnits.map((unit) => (
                <FlipClockCard key={unit.label} value={unit.value} label={unit.label} />
              ))}
            </div>

            {/* Clean, Borderless, Bold Next Exam Info */}
            {snapshot.countdownTarget && (
              <div className="w-full pt-0.5 text-center text-[11px] sm:text-xs leading-snug font-bold text-[#111111]">
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                  <span className="whitespace-nowrap">
                    <span className="text-neutral-600 font-semibold">Next Exam:</span>{' '}
                    <span className="text-[#B80D27] font-extrabold tabular-nums">
                      {snapshot.countdownTarget.fullDateDisplay}
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-red-300">·</span>
                  <span>
                    <span className="text-neutral-600 font-semibold">Subject:</span>{' '}
                    <span className="font-extrabold text-[#111111]">
                      {snapshot.countdownTarget.subject}
                    </span>{' '}
                    <span className="text-[#B80D27] font-extrabold">
                      ({snapshot.countdownTarget.paperCode})
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-red-300">·</span>
                  <span className="whitespace-nowrap">
                    <span className="text-neutral-600 font-semibold">Time:</span>{' '}
                    <span className="text-[#B80D27] font-extrabold tabular-nums">
                      {normalizeTimeDisplay(snapshot.countdownTarget.timeDisplay)}
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 2. Compact, Minimal-Border Collapsible Examination Schedule Accordion */}
      <div>
        {/* Mobile Accordion Trigger Button (Collapsed by Default, Compact, No Heavy Box) */}
        <button
          type="button"
          onClick={() => setIsMobileScheduleOpen((prev) => !prev)}
          aria-expanded={isMobileScheduleOpen}
          aria-controls="exam-schedule-table-panel"
          className="md:hidden w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#FFF5F6] hover:bg-[#FFF1F2] active:bg-red-100/70 transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#B80D27]"
        >
          <span className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold tracking-tight text-[#111111]">
            <BookOpen className="w-3.5 h-3.5 text-[#C8102E] shrink-0" aria-hidden="true" />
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

        {/* Desktop Compact Header */}
        <div className="hidden md:flex items-center justify-between gap-2 px-1 pb-1">
          <h2 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-[#111111]">
            <BookOpen className="w-3.5 h-3.5 text-[#C8102E] shrink-0" aria-hidden="true" />
            <span>
              Examination Schedule <span className="text-[#C8102E]">(2026)</span>
            </span>
          </h2>
          <span className="text-[11px] font-bold text-neutral-600">
            Time: 11:00 AM · 6 Papers
          </span>
        </div>

        {/* Smooth Expand/Collapse Schedule Panel */}
        <div
          id="exam-schedule-table-panel"
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none md:block ${
            isMobileScheduleOpen
              ? 'grid-rows-[1fr] opacity-100 mt-1.5 md:mt-0'
              : 'grid-rows-[0fr] opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto'
          }`}
        >
          <div className="overflow-hidden md:overflow-visible">
            <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
              <table className="w-full min-w-[540px] border-collapse text-left bg-white">
                <thead>
                  <tr className="bg-[#9E0B22] text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wide">
                    <th scope="col" className="py-1.5 px-2 whitespace-nowrap w-10 text-center">
                      Sl. No.
                    </th>
                    <th scope="col" className="py-1.5 px-2 whitespace-nowrap">
                      Date
                    </th>
                    <th scope="col" className="py-1.5 px-2 whitespace-nowrap">
                      Day
                    </th>
                    <th scope="col" className="py-1.5 px-2 whitespace-nowrap">
                      Paper Code
                    </th>
                    <th scope="col" className="py-1.5 px-2">
                      Subject
                    </th>
                    <th scope="col" className="py-1.5 px-2 whitespace-nowrap text-right">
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
