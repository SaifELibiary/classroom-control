import React from 'react';
import { Shuffle, Users, Minus, Plus } from 'lucide-react';
import { Student, StudentGroup } from '../types';

interface GroupMakerProps {
  students: Student[];
  groupCount: number;
  groups: StudentGroup[];
  onChangeGroupCount: (count: number) => void;
  onGenerateGroups: () => void;
  onOpenStudentList: () => void;
}

const GROUP_STYLES = [
  { border: 'border-[#0D9488]/30', headerBg: 'bg-gradient-to-l from-[#0D9488] to-[#0F766E]', bodyBg: 'bg-[#F0FDFA]/60', text: 'text-[#0F766E]' },
  { border: 'border-[#2563EB]/30', headerBg: 'bg-gradient-to-l from-[#2563EB] to-[#1D4ED8]', bodyBg: 'bg-[#EFF6FF]/60', text: 'text-[#1D4ED8]' },
  { border: 'border-[#D97706]/30', headerBg: 'bg-gradient-to-l from-[#F59E0B] to-[#D97706]', bodyBg: 'bg-[#FFFBEB]/60', text: 'text-[#B45309]' },
  { border: 'border-[#7C3AED]/30', headerBg: 'bg-gradient-to-l from-[#7C3AED] to-[#6D28D9]', bodyBg: 'bg-[#F5F3FF]/60', text: 'text-[#6D28D9]' },
  { border: 'border-[#E11D48]/30', headerBg: 'bg-gradient-to-l from-[#E11D48] to-[#BE123C]', bodyBg: 'bg-[#FFF1F2]/60', text: 'text-[#BE123C]' },
  { border: 'border-[#0284C7]/30', headerBg: 'bg-gradient-to-l from-[#0EA5E9] to-[#0284C7]', bodyBg: 'bg-[#F0F9FF]/60', text: 'text-[#0369A1]' },
  { border: 'border-[#059669]/30', headerBg: 'bg-gradient-to-l from-[#10B981] to-[#059669]', bodyBg: 'bg-[#ECFDF5]/60', text: 'text-[#047857]' },
  { border: 'border-[#4F46E5]/30', headerBg: 'bg-gradient-to-l from-[#6366F1] to-[#4F46E5]', bodyBg: 'bg-[#EEF2FF]/60', text: 'text-[#4338CA]' },
];

export const GroupMaker: React.FC<GroupMakerProps> = ({
  students,
  groupCount,
  groups,
  onChangeGroupCount,
  onGenerateGroups,
  onOpenStudentList,
}) => {
  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white p-8 sm:p-12 text-center min-h-[400px] shadow-[0_4px_20px_-6px_rgba(15,23,42,0.08)]">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
          <Users className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-[#0F172A]">قائمة الطلاب فارغة</h2>
        <p className="mt-2 max-w-md text-base sm:text-lg text-[#64748B]">
          أضف أسماء الطلاب أولاً لتتمكن من توزيعهم على مجموعات عشوائية.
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

  const maxAllowedGroups = Math.max(2, Math.min(12, students.length));

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-3xl border border-[#E2E8F0] bg-white px-5 sm:px-6 py-4 sm:py-5 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.07)]">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">توزيع المجموعات</h2>
          <p className="mt-1 text-sm sm:text-base text-[#64748B] tabular-nums">
            إجمالي الطلاب: {students.length}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <div className="flex items-center justify-between sm:justify-start gap-3 rounded-2xl border border-[#DCE3EC] bg-[#F8FAFC] px-4 py-2">
            <span className="text-base sm:text-lg font-bold text-[#0F172A]">عدد المجموعات:</span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onChangeGroupCount(Math.max(2, groupCount - 1))}
                disabled={groupCount <= 2}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCE3EC] bg-white text-[#0F172A] hover:bg-[#EFF4F9] disabled:opacity-40 cursor-pointer"
                aria-label="تقليل عدد المجموعات"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="min-w-8 text-center text-2xl font-black text-[#0D9488] tabular-nums">
                {groupCount}
              </span>
              <button
                type="button"
                onClick={() => onChangeGroupCount(Math.min(maxAllowedGroups, groupCount + 1))}
                disabled={groupCount >= maxAllowedGroups}
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCE3EC] bg-white text-[#0F172A] hover:bg-[#EFF4F9] disabled:opacity-40 cursor-pointer"
                aria-label="زيادة عدد المجموعات"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onGenerateGroups}
            className="flex min-h-[52px] items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-l from-[#0D9488] to-[#0284C7] px-7 py-3 text-lg sm:text-xl font-bold text-white shadow-sm hover:from-[#0F766E] hover:to-[#0369A1] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="h-5 w-5 sm:h-6 sm:w-6" />
            <span>قسّم الطلاب عشوائيًا</span>
          </button>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#CBD5E1] bg-white/80 p-10 sm:p-14 text-center">
          <p className="text-lg sm:text-xl font-semibold text-[#64748B]">
            اختر عدد المجموعات ثم اضغط على «قسّم الطلاب عشوائيًا» لإنشاء المجموعات.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {groups.map((group) => {
            const style = GROUP_STYLES[group.colorIndex % GROUP_STYLES.length];
            return (
              <div
                key={group.id}
                className={`overflow-hidden rounded-3xl border ${style.border} ${style.bodyBg} flex flex-col shadow-[0_4px_20px_-6px_rgba(15,23,42,0.07)]`}
              >
                <div className={`${style.headerBg} px-5 py-3.5 flex items-center justify-between text-white`}>
                  <h3 className="text-xl sm:text-2xl font-extrabold">{group.name}</h3>
                  <span className="text-sm sm:text-base font-bold opacity-90 tabular-nums">
                    {group.students.length} طلاب
                  </span>
                </div>

                <ul className="p-4 space-y-2.5 flex-1">
                  {group.students.map((stu, idx) => (
                    <li
                      key={stu.id}
                      className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 border border-slate-900/5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                    >
                      <span className={`text-base font-extrabold tabular-nums ${style.text}`}>
                        {idx + 1}.
                      </span>
                      <span className="text-lg sm:text-xl font-bold text-[#0F172A]">{stu.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
