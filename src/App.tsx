import React, { useEffect, useMemo, useState } from 'react';
import {
  Disc,
  Trophy,
  Mic,
  Users,
  Timer,
  Star,
  ListChecks,
  Bell,
} from 'lucide-react';
import { Student, StudentGroup, TabId } from './types';
import {
  loadCalledIds,
  loadGroupCount,
  loadGroups,
  loadInitialStudents,
  saveCalledIds,
  saveGroupCount,
  saveGroups,
  saveStudents,
} from './utils/storage';
import { playTimerAlarm } from './utils/sound';
import { StudentListModal } from './components/StudentListModal';
import { SpinWheel } from './components/SpinWheel';
import { StudentPoints } from './components/StudentPoints';
import { NoiseMeter } from './components/NoiseMeter';
import { GroupMaker } from './components/GroupMaker';
import { ActivityTimer } from './components/ActivityTimer';
import { StarCertificateModal } from './components/StarCertificateModal';

const NAV_ITEMS: {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'wheel', label: 'عجلة الاختيار', shortLabel: 'العجلة', icon: Disc },
  { id: 'points', label: 'نقاط الطلاب', shortLabel: 'النقاط', icon: Trophy },
  { id: 'noise', label: 'مقياس الإزعاج', shortLabel: 'الإزعاج', icon: Mic },
  { id: 'groups', label: 'المجموعات', shortLabel: 'المجموعات', icon: Users },
  { id: 'timer', label: 'مؤقت النشاط', shortLabel: 'المؤقت', icon: Timer },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('wheel');
  const [students, setStudents] = useState<Student[]>(() => loadInitialStudents());
  const [calledIds, setCalledIds] = useState<string[]>(() => loadCalledIds());
  const [groupCount, setGroupCount] = useState<number>(() => loadGroupCount());
  const [groups, setGroups] = useState<StudentGroup[]>(() => loadGroups());

  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);

  const [timerTotalSeconds, setTimerTotalSeconds] = useState<number>(300);
  const [timerRemainingSeconds, setTimerRemainingSeconds] = useState<number>(300);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [timerFinished, setTimerFinished] = useState<boolean>(false);

  useEffect(() => {
    saveStudents(students);
  }, [students]);

  useEffect(() => {
    saveCalledIds(calledIds);
  }, [calledIds]);

  useEffect(() => {
    saveGroupCount(groupCount);
  }, [groupCount]);

  useEffect(() => {
    saveGroups(groups);
  }, [groups]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerRemainingSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          playTimerAlarm();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const handleSaveStudents = (nextStudents: Student[]) => {
    setStudents(nextStudents);
    const validIds = new Set(nextStudents.map((s) => s.id));
    setCalledIds((prev) => prev.filter((id) => validIds.has(id)));
    setGroups([]);
  };

  const handleChangePoint = (studentId: string, delta: number) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        return {
          ...s,
          points: s.points + delta,
          participations: delta > 0 ? s.participations + 1 : s.participations,
        };
      })
    );
  };

  const handleAwardPointFromWheel = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? { ...s, points: s.points + 1, participations: s.participations + 1 }
          : s
      )
    );
  };

  const handleAddPointToAll = () => {
    setStudents((prev) =>
      prev.map((s) => ({
        ...s,
        points: s.points + 1,
        participations: s.participations + 1,
      }))
    );
  };

  const handleResetAllPoints = () => {
    setStudents((prev) =>
      prev.map((s) => ({
        ...s,
        points: 0,
        participations: 0,
      }))
    );
  };

  const handleMarkCalled = (studentId: string) => {
    setCalledIds((prev) => (prev.includes(studentId) ? prev : [...prev, studentId]));
  };

  const handleResetCalled = () => {
    setCalledIds([]);
  };

  const handleGenerateGroups = () => {
    if (students.length === 0) return;
    const count = Math.max(2, Math.min(groupCount, students.length));
    const shuffled = [...students];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const nextGroups: StudentGroup[] = Array.from({ length: count }, (_, idx) => ({
      id: idx + 1,
      name: `المجموعة ${idx + 1}`,
      colorIndex: idx,
      students: [],
    }));

    shuffled.forEach((student, idx) => {
      nextGroups[idx % count].students.push(student);
    });

    setGroups(nextGroups);
  };

  const handleSetTimerMinutes = (minutes: number) => {
    const secs = minutes * 60;
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerTotalSeconds(secs);
    setTimerRemainingSeconds(secs);
  };

  const handleAdjustTimerSeconds = (delta: number) => {
    setTimerFinished(false);
    setTimerRemainingSeconds((prev) => {
      const next = Math.max(0, prev + delta);
      setTimerTotalSeconds((tot) => Math.max(tot, next));
      return next;
    });
  };

  const handleToggleTimerRun = () => {
    if (timerRemainingSeconds === 0) return;
    setTimerFinished(false);
    setTimerRunning((prev) => !prev);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimerFinished(false);
    setTimerRemainingSeconds(timerTotalSeconds);
  };

  const topStudent = useMemo(() => {
    if (students.length === 0) return null;
    return [...students].sort((a, b) => b.points - a.points || b.participations - a.participations)[0];
  }, [students]);

  const remainingWheelCount = useMemo(() => {
    const calledSet = new Set(calledIds);
    return students.filter((s) => !calledSet.has(s.id)).length;
  }, [students, calledIds]);

  const timerBadgeText = `${String(Math.floor(timerRemainingSeconds / 60)).padStart(2, '0')}:${String(
    timerRemainingSeconds % 60
  ).padStart(2, '0')}`;

  return (
    <div dir="rtl" className="min-h-[100dvh] text-[#0F172A] flex flex-col">
      {/* Chic Luminous Glass Header */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/88 backdrop-blur-md">
        <div className="mx-auto flex h-14 lg:h-[72px] max-w-[1440px] items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 lg:px-8">
          <span className="text-lg sm:text-xl lg:text-2xl font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0">
            غرفة تحكم الصف
          </span>

          <nav className="hidden lg:flex items-center gap-6" aria-label="أدوات الحصة">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex items-center gap-2 py-5 text-base xl:text-lg font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[#0D9488]'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-[#0D9488]' : 'text-[#94A3B8]'}`} />
                  <span>{item.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-[3px] rounded-t-full bg-gradient-to-l from-[#0D9488] to-[#2563EB]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsCertificateOpen(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#162447] to-[#1F3A6D] px-3.5 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-base lg:text-lg font-bold text-white shadow-sm ring-1 ring-[#F59E0B]/40 hover:from-[#1B2C57] hover:to-[#274682] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Star className="h-4 w-4 sm:h-5 sm:w-5 fill-[#FBBF24] text-[#FBBF24]" />
              <span>نجم الحصة</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Sub-Toolbar */}
      <div className="border-b border-[#E6ECF3] bg-white/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setIsStudentModalOpen(true)}
              className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[#DCE3EC] bg-white px-3.5 sm:px-4 py-1.5 text-sm sm:text-base font-bold text-[#0F172A] shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:border-[#0D9488]/50 hover:bg-[#F8FAFC] transition-all cursor-pointer whitespace-nowrap"
            >
              <ListChecks className="h-4 w-4 sm:h-5 sm:w-5 text-[#0D9488]" />
              <span>قائمة الطلاب ({students.length})</span>
            </button>

            {students.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm md:text-base text-[#64748B] tabular-nums">
                <span>المتبقي بالعجلة: {remainingWheelCount} من {students.length}</span>
                {topStudent && topStudent.points > 0 && (
                  <>
                    <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                    <span>
                      المتصدر: <strong className="text-[#0F172A]">{topStudent.name}</strong> ({topStudent.points} ن)
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {(timerRunning || timerFinished) && activeTab !== 'timer' && (
            <button
              type="button"
              onClick={() => setActiveTab('timer')}
              className={`flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-1.5 text-sm sm:text-base font-extrabold tabular-nums shadow-sm transition-colors cursor-pointer whitespace-nowrap ${
                timerFinished
                  ? 'bg-[#E11D48] text-white'
                  : 'bg-[#0F172A] text-white'
              }`}
            >
              {timerFinished ? <Bell className="h-4 w-4" /> : <Timer className="h-4 w-4 text-[#2DD4BF]" />}
              <span dir="ltr">{timerFinished ? 'انتهى الوقت!' : timerBadgeText}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Content Stage */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 lg:pb-8">
        {activeTab === 'wheel' && (
          <SpinWheel
            students={students}
            calledIds={calledIds}
            onMarkCalled={handleMarkCalled}
            onResetCalled={handleResetCalled}
            onAwardPointFromWheel={handleAwardPointFromWheel}
            onOpenStudentList={() => setIsStudentModalOpen(true)}
          />
        )}

        {activeTab === 'points' && (
          <StudentPoints
            students={students}
            onChangePoint={handleChangePoint}
            onAddPointToAll={handleAddPointToAll}
            onResetAllPoints={handleResetAllPoints}
            onOpenStudentList={() => setIsStudentModalOpen(true)}
          />
        )}

        {activeTab === 'noise' && <NoiseMeter />}

        {activeTab === 'groups' && (
          <GroupMaker
            students={students}
            groupCount={groupCount}
            groups={groups}
            onChangeGroupCount={setGroupCount}
            onGenerateGroups={handleGenerateGroups}
            onOpenStudentList={() => setIsStudentModalOpen(true)}
          />
        )}

        {activeTab === 'timer' && (
          <ActivityTimer
            totalSeconds={timerTotalSeconds}
            remainingSeconds={timerRemainingSeconds}
            isRunning={timerRunning}
            isFinished={timerFinished}
            onSetMinutes={handleSetTimerMinutes}
            onAdjustSeconds={handleAdjustTimerSeconds}
            onToggleRun={handleToggleTimerRun}
            onReset={handleResetTimer}
            onDismissFinish={() => setTimerFinished(false)}
          />
        )}
      </main>

      {/* Mobile & Tablet Fixed Bottom Tab Bar */}
      <nav
        aria-label="التنقل السريع للأدوات"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 h-[62px] border-t border-[#E2E8F0] bg-white/92 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      >
        <div className="grid h-full grid-cols-5 items-center max-w-2xl mx-auto px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center h-full gap-1 transition-colors cursor-pointer ${
                  isActive ? 'text-[#0D9488]' : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                <div
                  className={`flex items-center justify-center rounded-xl px-3 py-1 transition-colors ${
                    isActive ? 'bg-[#0D9488]/12' : ''
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
                </div>
                <span className="text-[11px] font-bold leading-none whitespace-nowrap">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <StudentListModal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
        students={students}
        onSaveStudents={handleSaveStudents}
      />

      <StarCertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        students={students}
      />
    </div>
  );
}
