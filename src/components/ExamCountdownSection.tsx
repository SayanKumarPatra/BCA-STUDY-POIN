import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, CheckCircle2, Calendar, Clock } from 'lucide-react';
import {
  BCA_3RD_SEM_EXAM_SCHEDULE_2026,
  computeExamScheduleSnapshot,
} from '../constants/examSchedule';

function padTwo(value: number): string {
  return String(Math.max(0, value)).padStart(2, '0');
}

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
      className="w-full max-w-5xl mx-auto mt-0.5 mb-1.5 sm:my-2"
    >
      <div className="bg-white text-[#111111] rounded-xl sm:rounded-2xl border border-red-200 shadow-[0_8px_24px_rgba(0,0,0,0.28)] overflow-hidden">
        {/* Compact Deep Red Top Strip */}
        <div className="bg-[#9E0B22] text-white px-3 py-1.5 sm:px-4 sm:py-2 flex items-center justify-between gap-2">
          <h1 className="text-[12px] sm:text-sm md:text-base font-extrabold tracking-tight leading-tight">
            BCA 3rd Semester External Examination – 2026
          </h1>
          <span className="text-[10px] sm:text-[11px] font-bold text-white/90 whitespace-nowrap shrink-0">
            IST (11:00 AM)
          </span>
        </div>

        {/* Dynamic Automatic Status Zone: Countdown | Exam Starts Today | All Completed */}
        <div className="px-2.5 py-2.5 sm:px-4 sm:py-3 border-b border-neutral-200 bg-white">
          {snapshot.displayMode === 'all-completed' ? (
            /* STATE 4: ALL EXAMINATIONS COMPLETED */
            <div className="rounded-lg border border-red-200 bg-red-50/70 px-3 py-3 sm:py-3.5 text-center">
              <div className="inline-flex items-center justify-center gap-2 text-[#9E0B22]">
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" aria-hidden="true" />
                <span className="text-sm sm:text-base md:text-lg font-extrabold tracking-tight text-black">
                  ALL EXAMINATIONS COMPLETED!
                </span>
              </div>
              <p className="mt-1 text-[11px] sm:text-xs font-semibold text-neutral-700">
                All 6 papers of BCA 3rd Semester External Examination 2026 have concluded. Best wishes for your results!
              </p>
            </div>
          ) : snapshot.displayMode === 'exam-starts-today' && snapshot.activeExamDayItem ? (
            /* STATE 2: EXAM STARTS TODAY */
            <div className="rounded-lg border-2 border-[#9E0B22] bg-red-50 px-3 py-2.5 sm:px-4 sm:py-3 text-center exam-row-live-blink">
              <div className="inline-block px-2.5 py-0.5 rounded bg-[#9E0B22] text-white text-[11px] sm:text-xs font-extrabold tracking-wider uppercase">
                EXAM STARTS TODAY!
              </div>
              <h2 className="mt-1.5 text-sm sm:text-base font-extrabold text-black leading-snug">
                {snapshot.activeExamDayItem.subject}
              </h2>
              <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-bold text-black">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#9E0B22] shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">
                    {snapshot.activeExamDayItem.fullDateDisplay}, {snapshot.activeExamDayItem.day}
                  </span>
                </span>
                <span className="text-neutral-400" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#9E0B22] font-extrabold">
                  Paper Code: {snapshot.activeExamDayItem.paperCode}
                </span>
                <span className="text-neutral-400" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#9E0B22] tabular-nums whitespace-nowrap">
                  <Clock className="w-3.5 h-3.5 text-[#9E0B22] shrink-0" aria-hidden="true" />
                  <span>{snapshot.activeExamDayItem.timeDisplay} (IST)</span>
                </span>
              </div>
            </div>
          ) : (
            /* STATE 1 & STATE 3: LIVE COUNTDOWN (Initial or Auto-Switched to Next Exam) */
            <div className="flex flex-col items-center gap-2">
              {/* 4 Compact Side-by-Side Countdown Boxes */}
              <div
                className="grid grid-cols-4 gap-1.5 sm:gap-2.5 w-full max-w-[300px] sm:max-w-[360px]"
                role="timer"
                aria-live="off"
                aria-label="Time remaining until next examination"
              >
                {countdownUnits.map((unit) => (
                  <div
                    key={unit.label}
                    className="bg-[#B80D27] text-white rounded-lg py-1.5 sm:py-2 px-1 text-center border border-[#8A091D]"
                  >
                    <div className="text-lg sm:text-2xl font-extrabold leading-none tabular-nums">
                      {unit.value}
                    </div>
                    <div className="mt-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white/90 leading-none">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Compact Next Exam Info Line (Date, Day, Paper Code, Subject, Time) */}
              {snapshot.countdownTarget && (
                <div className="w-full text-center px-2 py-1 rounded-md bg-red-50 border border-red-200/90 text-[11px] sm:text-xs font-bold text-black leading-snug">
                  <span className="text-[#9E0B22] font-extrabold">Next Exam: </span>
                  <span className="tabular-nums">
                    {snapshot.countdownTarget.fullDateDisplay}, {snapshot.countdownTarget.day}
                  </span>
                  <span className="mx-1 text-neutral-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#9E0B22] font-extrabold">
                    {snapshot.countdownTarget.paperCode}
                  </span>
                  <span className="mx-1 text-neutral-400" aria-hidden="true">
                    –
                  </span>
                  <span>{snapshot.countdownTarget.subject}</span>
                  <span className="mx-1 text-neutral-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#9E0B22] tabular-nums whitespace-nowrap">
                    {snapshot.countdownTarget.timeDisplay}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Compact Examination Schedule Table (Collapsible Accordion on Mobile, Always Open on Desktop) */}
        <div className="px-2 py-1.5 sm:px-4 sm:py-2.5 bg-white">
          {/* Mobile Accordion Trigger Button (Collapsed by Default) */}
          <button
            type="button"
            onClick={() => setIsMobileScheduleOpen((prev) => !prev)}
            aria-expanded={isMobileScheduleOpen}
            aria-controls="exam-schedule-table-panel"
            className="md:hidden w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border border-red-200 bg-red-50/60 hover:bg-red-50 active:bg-red-100/70 transition-colors cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#9E0B22]"
          >
            <span className="text-xs font-extrabold tracking-wide text-black">
              Examination Schedule{' '}
              <span className="text-[#9E0B22]">(2026)</span>
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`w-4 h-4 text-[#9E0B22] shrink-0 transition-transform duration-300 ease-out motion-reduce:transition-none ${
                isMobileScheduleOpen ? 'rotate-180' : 'rotate-0'
              }`}
            />
          </button>

          {/* Desktop Static Header (Unchanged Desktop Layout) */}
          <div className="hidden md:flex items-center justify-between gap-2 mb-1.5 px-0.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-black">
              Examination Schedule <span className="text-[#9E0B22]">(2026)</span>
            </h2>
            <span className="text-[11px] font-semibold text-neutral-500">
              Time: 11:00 AM · 6 Papers
            </span>
          </div>

          <div
            id="exam-schedule-table-panel"
            className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none md:block ${
              isMobileScheduleOpen
                ? 'grid-rows-[1fr] opacity-100 mt-2 md:mt-0'
                : 'grid-rows-[0fr] opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto'
            }`}
          >
            <div className="overflow-hidden md:overflow-visible">
              <div className="overflow-x-auto rounded-lg border border-neutral-200">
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
      </div>
    </section>
  );
};
