import React, { useMemo, useState } from 'react';
import { Plus, Minus, ArrowUpDown, RotateCcw, Users, Award } from 'lucide-react';
import { Student } from '../types';
import { playPointSound } from '../utils/sound';

interface StudentPointsProps {
  students: Student[];
  onChangePoint: (studentId: string, delta: number) => void;
  onAddPointToAll: () => void;
  onResetAllPoints: () => void;
  onOpenStudentList: () => void;
}

export const StudentPoints: React.FC<StudentPointsProps> = ({
  students,
  onChangePoint,
  onAddPointToAll,
  onResetAllPoints,
  onOpenStudentList,
}) => {
  const [sortByPoints, setSortByPoints] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const displayedStudents = useMemo(() => {
    if (!sortByPoints) return students;
    return [...students].sort((a, b) => b.points - a.points || b.participations - a.participations);
  }, [students, sortByPoints]);

  const maxPoints = useMemo(() => {
    if (students.length === 0) return 0;
    return Math.max(...students.map((s) => s.points));
  }, [students]);

  const totalPoints = useMemo(
    () => students.reduce((acc, s) => acc + s.points, 0),
    [students]
  );

  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white p-8 sm:p-12 text-center min-h-[400px] shadow-[0_4px_20px_-6px_rgba(15,23,42,0.08)]">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
          <Users className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-[#0F172A]">لا يوجد طلاب في القائمة بعد</h2>
        <p className="mt-2 max-w-md text-base sm:text-lg text-[#64748B]">
          أضف أسماء طلابك أولاً لتظهر بطاقات النقاط هنا وتبقى محفوظة من حصة لحصة.
        </p>
        <button
          type="button"
          onClick={onOpenStudentList}
          className="mt-6 rounded-xl bg-[#0D9488] px-7 py-3.5 text-lg font-bold text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
        >
          إضافة قائمة الطلاب
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-3xl border border-[#E2E8F0] bg-white px-5 sm:px-6 py-4 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.07)]">
        <div className="flex flex-wrap items-center gap-3 text-base sm:text-lg">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">نقاط الطلاب</h2>
          <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
          <span className="text-[#64748B] tabular-nums">{students.length} طالب</span>
          <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
          <span className="text-[#64748B] tabular-nums">المجموع: {totalPoints}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setSortByPoints((prev) => !prev)}
            className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm sm:text-base font-bold transition-colors cursor-pointer whitespace-nowrap ${
              sortByPoints
                ? 'border-[#0F172A] bg-[#0F172A] text-white'
                : 'border-[#DCE3EC] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EFF4F9]'
            }`}
          >
            <ArrowUpDown className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>{sortByPoints ? 'مرتب حسب النقاط' : 'ترتيب حسب النقاط'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playPointSound(true);
              onAddPointToAll();
            }}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-4 py-2 text-sm sm:text-base font-bold text-[#0F766E] hover:bg-[#CCFBF1] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
            <span>نقطة للجميع</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-2 text-sm sm:text-base font-bold text-[#BE123C] hover:bg-[#FFE4E6] transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>تصفير النقاط</span>
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E11D48]/30 bg-[#FFF1F2] px-3 py-1.5">
              <span className="text-sm font-bold text-[#BE123C] px-1">تأكيد التصفير؟</span>
              <button
                type="button"
                onClick={() => {
                  onResetAllPoints();
                  setConfirmReset(false);
                }}
                className="min-h-[36px] rounded-lg bg-[#E11D48] px-3 py-1 text-sm font-bold text-white hover:bg-[#BE123C] cursor-pointer"
              >
                نعم، صفّر
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[36px] rounded-lg bg-white px-3 py-1 text-sm font-bold text-[#64748B] border border-[#DCE3EC] hover:bg-[#F8FAFC] cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
        {displayedStudents.map((student) => {
          const isLeader = maxPoints > 0 && student.points === maxPoints;

          return (
            <div
              key={student.id}
              className={`flex flex-col justify-between rounded-3xl border p-5 transition-all shadow-[0_4px_20px_-6px_rgba(15,23,42,0.07)] ${
                isLeader
                  ? 'border-[#F59E0B] bg-gradient-to-b from-[#FFFBEB] to-white'
                  : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug break-words">
                    {student.name}
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-[#64748B] tabular-nums">
                    <span>المشاركات: {student.participations}</span>
                    {isLeader && (
                      <>
                        <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-extrabold text-[#D97706]">
                          <Award className="h-4 w-4" />
                          المتصدر
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div
                  className={`flex flex-col items-center justify-center rounded-2xl border px-4 py-2 shrink-0 min-w-[68px] ${
                    isLeader
                      ? 'border-[#FDE68A] bg-[#FEF3C7]/70'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <span
                    className={`text-3xl sm:text-4xl font-black tabular-nums leading-none ${
                      isLeader ? 'text-[#B45309]' : 'text-[#0D9488]'
                    }`}
                  >
                    {student.points}
                  </span>
                  <span className="mt-1 text-[11px] font-bold text-[#64748B]">نقطة</span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 pt-4 border-t border-[#F1F5F9]">
                <button
                  type="button"
                  onClick={() => {
                    playPointSound(true);
                    onChangePoint(student.id, 1);
                  }}
                  className="flex h-12 sm:h-14 items-center justify-center rounded-2xl bg-gradient-to-l from-[#0D9488] to-[#0284C7] text-white shadow-sm hover:from-[#0F766E] hover:to-[#0369A1] active:scale-[0.97] transition-all cursor-pointer"
                  aria-label={`إضافة نقطة لـ ${student.name}`}
                >
                  <Plus className="h-6 w-6 stroke-[2.75]" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playPointSound(false);
                    onChangePoint(student.id, -1);
                  }}
                  className="flex h-12 sm:h-14 items-center justify-center rounded-2xl border border-[#DCE3EC] bg-[#F8FAFC] text-[#475569] hover:bg-[#EFF4F9] active:scale-[0.97] transition-all cursor-pointer"
                  aria-label={`خصم نقطة من ${student.name}`}
                >
                  <Minus className="h-6 w-6 stroke-[2.75]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
