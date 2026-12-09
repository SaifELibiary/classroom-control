import React, { useEffect, useState } from 'react';
import { Users, X, Trash2, Check, RotateCcw } from 'lucide-react';
import { Student } from '../types';
import { DEFAULT_SAMPLE_NAMES, mergeStudentNamesPreservingStats } from '../utils/storage';

interface StudentListModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  onSaveStudents: (nextStudents: Student[]) => void;
}

export const StudentListModal: React.FC<StudentListModalProps> = ({
  isOpen,
  onClose,
  students,
  onSaveStudents,
}) => {
  const [textValue, setTextValue] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTextValue(students.map((s) => s.name).join('\n'));
    }
  }, [isOpen, students]);

  if (!isOpen) return null;

  const parsedCount = textValue
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0).length;

  const handleSave = () => {
    const merged = mergeStudentNamesPreservingStats(textValue, students);
    onSaveStudents(merged);
    onClose();
  };

  const handleLoadSample = () => {
    setTextValue(DEFAULT_SAMPLE_NAMES.join('\n'));
  };

  const handleClear = () => {
    setTextValue('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/60 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-list-modal-title"
    >
      <div className="w-full max-w-2xl rounded-t-3xl sm:rounded-3xl border border-[#E2E8F0] bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] px-5 sm:px-6 py-4 sm:py-5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
              <Users className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h2 id="student-list-modal-title" className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                قائمة الطلاب
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] truncate">
                ألصق أسماء الطلاب (كل اسم في سطر) وستنحفظ تلقائيًا
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-5 sm:p-6 flex-1 overflow-y-auto space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-base font-bold text-[#0F172A] tabular-nums">
              عدد الأسماء المدخلة: {parsedCount}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DCE3EC] bg-[#F8FAFC] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#0F172A] hover:bg-[#EFF4F9] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                <span>قائمة تجريبية</span>
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2 text-xs sm:text-sm font-bold text-[#BE123C] hover:bg-[#FFE4E6] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" />
                <span>مسح الكل</span>
              </button>
            </div>
          </div>

          <textarea
            value={textValue}
            onChange={(e) => setTextValue(e.target.value)}
            rows={10}
            dir="rtl"
            placeholder={'اكتب أو الصق أسماء الطلاب هنا...\nمثال:\nأحمد محمد\nسارة خالد\nفهد العتيبي'}
            className="w-full rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 text-lg sm:text-xl leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          />

          <p className="text-xs sm:text-sm text-[#64748B]">
            ملاحظة: عند تعديل القائمة، تبقى نقاط ومشاركات الطلاب الذين لم تتغير أسماؤهم محفوظة كما هي.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#F1F5F9] bg-[#F8FAFC] px-5 sm:px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-xl border border-[#DCE3EC] bg-white px-5 py-2.5 text-base font-bold text-[#64748B] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex min-h-[46px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#0D9488] to-[#0284C7] px-7 py-2.5 text-base font-extrabold text-white shadow-sm hover:from-[#0F766E] hover:to-[#0369A1] transition-colors cursor-pointer"
          >
            <Check className="h-5 w-5" />
            <span>حفظ القائمة</span>
          </button>
        </div>
      </div>
    </div>
  );
};
