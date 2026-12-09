import React, { useEffect, useMemo, useState } from 'react';
import { X, Printer, Maximize2, Award, ArrowRight, Sparkles } from 'lucide-react';
import { CertificateConfig, Student, StudentGender } from '../types';
import { playCelebrationFanfare } from '../utils/sound';
import { loadTeacherSignature, saveTeacherSignature } from '../utils/storage';

interface StarCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
}

function getArabicOrdinal(rankIndex: number, gender: StudentGender): string {
  const maleOrdinals = [
    'الأول',
    'الثاني',
    'الثالث',
    'الرابع',
    'الخامس',
    'السادس',
    'السابع',
    'الثامن',
    'التاسع',
    'العاشر',
  ];
  const femaleOrdinals = [
    'الأولى',
    'الثانية',
    'الثالثة',
    'الرابعة',
    'الخامسة',
    'السادسة',
    'السابعة',
    'الثامنة',
    'التاسعة',
    'العاشرة',
  ];
  const list = gender === 'female' ? femaleOrdinals : maleOrdinals;
  return list[rankIndex] || `المركز ${rankIndex + 1}`;
}

function getTodayArabicDate(): string {
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date());
  } catch {
    return new Date().toLocaleDateString('ar');
  }
}

interface CertificateDesignProps {
  config: CertificateConfig;
  compact?: boolean;
}

const CertificateDesign: React.FC<CertificateDesignProps> = ({ config, compact = false }) => {
  return (
    <div
      dir="rtl"
      className={`relative w-full aspect-[1.414/1] bg-[#FAF5EB] text-[#4A2C1D] select-none overflow-hidden shadow-xl ${
        compact ? 'p-2.5 sm:p-5' : 'p-3 sm:p-8 lg:p-10'
      }`}
      style={{ fontFamily: "'Alexandria', 'Segoe UI', Tahoma, sans-serif" }}
    >
      {/* Subtle warm radial sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.68) 0%, rgba(243,233,212,0.48) 100%)',
        }}
      />

      {/* Outer Burnt-Brown Frame */}
      <div
        className={`relative h-full w-full border-[#4A2C1D] flex flex-col ${
          compact ? 'border-[3px] sm:border-[4px] p-1.5 sm:p-2.5' : 'border-[4px] sm:border-[5px] p-1.5 sm:p-3'
        }`}
      >
        {/* Inner Burnt-Brown Double Frame */}
        <div
          className={`relative h-full w-full border-[1.5px] sm:border-[2px] border-[#6B422B] flex flex-col items-center justify-between text-center ${
            compact ? 'px-3 py-2.5 sm:px-8 sm:py-5' : 'px-4 py-3 sm:px-10 sm:py-7'
          }`}
        >
          {/* Four Corner Ornaments */}
          <svg
            className={`absolute top-1 right-1 text-[#4A2C1D] ${
              compact ? 'h-5 w-5 sm:h-8 sm:w-8' : 'h-7 w-7 sm:h-12 sm:w-12'
            }`}
            viewBox="0 0 64 64"
            fill="none"
          >
            <path d="M58 6H18C11.3726 6 6 11.3726 6 18V58" stroke="currentColor" strokeWidth="3" />
            <path d="M52 13H22C17.0294 13 13 17.0294 13 22V52" stroke="#B07D3C" strokeWidth="2" />
            <circle cx="13" cy="13" r="3" fill="currentColor" />
          </svg>
          <svg
            className={`absolute top-1 left-1 -scale-x-100 text-[#4A2C1D] ${
              compact ? 'h-5 w-5 sm:h-8 sm:w-8' : 'h-7 w-7 sm:h-12 sm:w-12'
            }`}
            viewBox="0 0 64 64"
            fill="none"
          >
            <path d="M58 6H18C11.3726 6 6 11.3726 6 18V58" stroke="currentColor" strokeWidth="3" />
            <path d="M52 13H22C17.0294 13 13 17.0294 13 22V52" stroke="#B07D3C" strokeWidth="2" />
            <circle cx="13" cy="13" r="3" fill="currentColor" />
          </svg>
          <svg
            className={`absolute bottom-1 right-1 -scale-y-100 text-[#4A2C1D] ${
              compact ? 'h-5 w-5 sm:h-8 sm:w-8' : 'h-7 w-7 sm:h-12 sm:w-12'
            }`}
            viewBox="0 0 64 64"
            fill="none"
          >
            <path d="M58 6H18C11.3726 6 6 11.3726 6 18V58" stroke="currentColor" strokeWidth="3" />
            <path d="M52 13H22C17.0294 13 13 17.0294 13 22V52" stroke="#B07D3C" strokeWidth="2" />
            <circle cx="13" cy="13" r="3" fill="currentColor" />
          </svg>
          <svg
            className={`absolute bottom-1 left-1 -scale-x-100 -scale-y-100 text-[#4A2C1D] ${
              compact ? 'h-5 w-5 sm:h-8 sm:w-8' : 'h-7 w-7 sm:h-12 sm:w-12'
            }`}
            viewBox="0 0 64 64"
            fill="none"
          >
            <path d="M58 6H18C11.3726 6 6 11.3726 6 18V58" stroke="currentColor" strokeWidth="3" />
            <path d="M52 13H22C17.0294 13 13 17.0294 13 22V52" stroke="#B07D3C" strokeWidth="2" />
            <circle cx="13" cy="13" r="3" fill="currentColor" />
          </svg>

          {/* Top Star Medal + Burnt-Brown Title Box */}
          <div className="relative z-10 flex flex-col items-center">
            <svg
              className={
                compact
                  ? 'h-8 w-8 sm:h-12 sm:w-12 mb-1 sm:mb-1.5'
                  : 'h-12 w-12 sm:h-20 sm:w-20 lg:h-24 lg:w-24 mb-1.5 sm:mb-3'
              }
              viewBox="0 0 96 96"
              fill="none"
            >
              <path d="M35 60L25 90L39 83L45 91L48 64" fill="#7C3F23" />
              <path d="M61 60L71 90L57 83L51 91L48 64" fill="#4A2C1D" />
              <circle cx="48" cy="40" r="28" fill="#C8923A" stroke="#4A2C1D" strokeWidth="3" />
              <circle cx="48" cy="40" r="22" fill="#E6B966" stroke="#7C4E24" strokeWidth="1.5" />
              <path
                d="M48 23L52.6 32.8L63.4 34.2L55.4 41.7L57.5 52.4L48 47.2L38.5 52.4L40.6 41.7L32.6 34.2L43.4 32.8L48 23Z"
                fill="#4A2C1D"
              />
            </svg>

            <div
              className={`bg-[#4A2C1D] text-[#FAF5EB] rounded-lg shadow-sm border border-[#B07D3C]/50 ${
                compact ? 'px-4 py-1 sm:px-7 sm:py-1.5' : 'px-6 py-1.5 sm:px-12 sm:py-3 lg:px-16 lg:py-3.5'
              }`}
            >
              <h1
                className={`font-black tracking-wide leading-tight ${
                  compact
                    ? 'text-sm sm:text-2xl'
                    : 'text-xl sm:text-4xl lg:text-6xl'
                }`}
              >
                {config.title || 'نجم الحصة'}
              </h1>
            </div>
          </div>

          {/* Student Name + Line + Appreciation Sentence + Capsules */}
          <div className="relative z-10 flex flex-col items-center w-full max-w-3xl my-auto py-1">
            <div className="w-full flex flex-col items-center">
              <p
                className={`font-black text-[#2E1A10] leading-tight break-words text-center ${
                  compact
                    ? 'text-lg sm:text-3xl'
                    : 'text-2xl sm:text-5xl lg:text-[4rem]'
                }`}
              >
                {config.studentName || 'اسم الطالب'}
              </p>
              <div
                className={`bg-gradient-to-l from-transparent via-[#4A2C1D] to-transparent ${
                  compact ? 'h-[1.5px] w-3/4 mt-1 sm:mt-2' : 'h-[2px] sm:h-[3px] w-4/5 mt-1.5 sm:mt-3'
                }`}
              />
            </div>

            <p
              className={`font-semibold text-[#5C3A28] leading-snug max-w-2xl ${
                compact
                  ? 'mt-1.5 sm:mt-2.5 text-[11px] sm:text-sm'
                  : 'mt-2 sm:mt-4 text-xs sm:text-xl lg:text-3xl'
              }`}
            >
              {config.subtitle}
            </p>

            {(config.showPoints || config.showParticipations || config.showRank) && (
              <div
                className={`flex flex-wrap items-center justify-center ${
                  compact ? 'gap-1.5 sm:gap-2 mt-2 sm:mt-3' : 'gap-2 sm:gap-4 mt-2.5 sm:mt-6'
                }`}
              >
                {config.showPoints && (
                  <div
                    className={`rounded-full border border-[#4A2C1D] sm:border-2 bg-[#F3E9D6] font-bold text-[#4A2C1D] tabular-nums ${
                      compact
                        ? 'px-2 py-0.5 text-[10px] sm:px-3.5 sm:py-1 sm:text-xs'
                        : 'px-3 py-0.5 text-xs sm:px-6 sm:py-2 sm:text-lg'
                    }`}
                  >
                    النقاط: {config.pointsText}
                  </div>
                )}

                {config.showParticipations && (
                  <div
                    className={`rounded-full border border-[#4A2C1D] sm:border-2 bg-[#F3E9D6] font-bold text-[#4A2C1D] tabular-nums ${
                      compact
                        ? 'px-2 py-0.5 text-[10px] sm:px-3.5 sm:py-1 sm:text-xs'
                        : 'px-3 py-0.5 text-xs sm:px-6 sm:py-2 sm:text-lg'
                    }`}
                  >
                    المشاركات: {config.participationsText}
                  </div>
                )}

                {config.showRank && (
                  <div
                    className={`rounded-full border border-[#4A2C1D] sm:border-2 bg-[#F3E9D6] font-bold text-[#4A2C1D] ${
                      compact
                        ? 'px-2 py-0.5 text-[10px] sm:px-3.5 sm:py-1 sm:text-xs'
                        : 'px-3 py-0.5 text-xs sm:px-6 sm:py-2 sm:text-lg'
                    }`}
                  >
                    الترتيب: {config.rankText}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Signature & Date */}
          <div
            className={`relative z-10 w-full flex items-end justify-between border-t border-[#4A2C1D]/20 ${
              compact ? 'pt-1.5 sm:pt-2.5 text-[10px] sm:text-xs' : 'pt-2 sm:pt-4 text-[11px] sm:text-base lg:text-xl'
            }`}
          >
            <div className="text-right">
              <span className="block text-[#7C533D] font-medium text-[0.82em]">توقيع المعلم</span>
              <span className="font-extrabold text-[#4A2C1D]">{config.teacherSignature}</span>
            </div>

            <div className="text-left">
              <span className="block text-[#7C533D] font-medium text-[0.82em]">التاريخ</span>
              <span className="font-extrabold text-[#4A2C1D]">{config.dateText}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const StarCertificateModal: React.FC<StarCertificateModalProps> = ({
  isOpen,
  onClose,
  students,
}) => {
  const [isFullscreenView, setIsFullscreenView] = useState(false);

  const sortedByPoints = useMemo(
    () => [...students].sort((a, b) => b.points - a.points || b.participations - a.participations),
    [students]
  );

  const buildConfigForStudent = (
    student: Student | undefined,
    gender: StudentGender,
    existingSig: string,
    existingDate: string
  ): CertificateConfig => {
    const rankIdx = student ? sortedByPoints.findIndex((s) => s.id === student.id) : 0;
    const safeRankIdx = rankIdx >= 0 ? rankIdx : 0;

    return {
      studentId: student?.id || '',
      gender,
      studentName: student?.name || 'اسم الطالب',
      title: gender === 'female' ? 'نجمة الحصة' : 'نجم الحصة',
      subtitle:
        gender === 'female'
          ? 'تقديرًا لتميزها وتفاعلها في حصة اليوم'
          : 'تقديرًا لتميزه وتفاعله في حصة اليوم',
      pointsText: String(student?.points ?? 0),
      participationsText: String(student?.participations ?? 0),
      rankText: getArabicOrdinal(safeRankIdx, gender),
      showPoints: true,
      showParticipations: true,
      showRank: true,
      teacherSignature: existingSig,
      dateText: existingDate,
    };
  };

  const [config, setConfig] = useState<CertificateConfig>(() =>
    buildConfigForStudent(sortedByPoints[0], 'male', loadTeacherSignature(), getTodayArabicDate())
  );

  useEffect(() => {
    if (isOpen) {
      setIsFullscreenView(false);
      const topStudent = sortedByPoints[0];
      setConfig((prev) =>
        buildConfigForStudent(
          topStudent,
          prev.gender,
          loadTeacherSignature(),
          getTodayArabicDate()
        )
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSelectStudent = (studentId: string) => {
    const found = students.find((s) => s.id === studentId);
    if (!found) return;
    const rankIdx = sortedByPoints.findIndex((s) => s.id === found.id);
    setConfig((prev) => ({
      ...prev,
      studentId: found.id,
      studentName: found.name,
      pointsText: String(found.points),
      participationsText: String(found.participations),
      rankText: getArabicOrdinal(rankIdx >= 0 ? rankIdx : 0, prev.gender),
    }));
  };

  const handleGenderChange = (nextGender: StudentGender) => {
    const rankIdx = sortedByPoints.findIndex((s) => s.id === config.studentId);
    setConfig((prev) => ({
      ...prev,
      gender: nextGender,
      title: nextGender === 'female' ? 'نجمة الحصة' : 'نجم الحصة',
      subtitle:
        nextGender === 'female'
          ? 'تقديرًا لتميزها وتفاعلها في حصة اليوم'
          : 'تقديرًا لتميزه وتفاعله في حصة اليوم',
      rankText: getArabicOrdinal(rankIdx >= 0 ? rankIdx : 0, nextGender),
    }));
  };

  const handleLaunchFullscreen = () => {
    saveTeacherSignature(config.teacherSignature);
    setIsFullscreenView(true);
    playCelebrationFanfare();
  };

  const handlePrint = () => {
    window.print();
  };

  if (isFullscreenView) {
    return (
      <div
        className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#1D130D] p-3 sm:p-6 overflow-auto"
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-4 flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex items-center gap-2 text-[#FAF5EB]">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-[#E6B966]" />
            <span className="text-base sm:text-xl font-bold">عرض الشهادة على السبورة</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsFullscreenView(false)}
              className="flex min-h-[42px] items-center gap-2 rounded-xl border border-[#FAF5EB]/25 bg-white/10 px-4 py-2 text-sm sm:text-base font-bold text-[#FAF5EB] hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>تعديل</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex min-h-[42px] items-center gap-2 rounded-xl bg-[#E6B966] px-5 py-2 text-sm sm:text-base font-extrabold text-[#2E1A10] hover:bg-[#D9A74E] transition-colors cursor-pointer"
            >
              <Printer className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>طباعة الشهادة</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#FAF5EB]/25 bg-white/10 px-4 py-2 text-sm sm:text-base font-bold text-[#FAF5EB] hover:bg-white/20 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>إغلاق</span>
            </button>
          </div>
        </div>

        <div id="printable-certificate" className="w-full max-w-6xl">
          <CertificateDesign config={config} />
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/60 backdrop-blur-sm sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-editor-title"
    >
      <div className="w-full max-w-7xl rounded-t-3xl sm:rounded-3xl border border-[#E2E8F0] bg-white shadow-2xl overflow-hidden flex flex-col max-h-[94dvh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#F1F5F9] px-5 sm:px-6 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#4A2C1D] text-[#FAF5EB]">
              <Award className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h2 id="certificate-editor-title" className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                إعداد شهادة نجم الحصة
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] truncate">
                عدّل أي حقل وشاهد الشهادة تتحدث مباشرة قبل عرضها على السبورة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Split Editor + Live Preview */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 p-4 sm:p-6">
          {/* Live Certificate Preview (shown first on mobile/tablet so edits are immediately visible) */}
          <div className="order-first lg:order-last lg:col-span-7 flex flex-col justify-center rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] p-3 sm:p-6">
            <p className="text-xs sm:text-sm font-bold text-[#64748B] mb-2.5">معاينة مباشرة للشهادة:</p>
            <CertificateDesign config={config} compact />
          </div>

          {/* Controls Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold text-[#0F172A] mb-1.5">
                  اختيار الطالب من القائمة
                </label>
                <select
                  value={config.studentId}
                  onChange={(e) => handleSelectStudent(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-base font-semibold text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                >
                  {sortedByPoints.length === 0 && <option value="">لا يوجد طلاب</option>}
                  {sortedByPoints.map((s, idx) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.points} ن){idx === 0 ? ' — الأعلى' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-sm font-bold text-[#0F172A] mb-1.5">الصيغة</span>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F1F5F9] p-1">
                  <button
                    type="button"
                    onClick={() => handleGenderChange('male')}
                    className={`min-h-[38px] rounded-lg py-1.5 text-base font-bold transition-colors cursor-pointer ${
                      config.gender === 'male'
                        ? 'bg-[#4A2C1D] text-white shadow-sm'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    طالب
                  </button>
                  <button
                    type="button"
                    onClick={() => handleGenderChange('female')}
                    className={`min-h-[38px] rounded-lg py-1.5 text-base font-bold transition-colors cursor-pointer ${
                      config.gender === 'female'
                        ? 'bg-[#4A2C1D] text-white shadow-sm'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    طالبة
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold text-[#0F172A] mb-1.5">
                  الاسم في الشهادة
                </label>
                <input
                  type="text"
                  value={config.studentName}
                  onChange={(e) => setConfig((p) => ({ ...p, studentName: e.target.value }))}
                  className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-base font-semibold text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#0F172A] mb-1.5">
                  عنوان الشهادة
                </label>
                <input
                  type="text"
                  value={config.title}
                  onChange={(e) => setConfig((p) => ({ ...p, title: e.target.value }))}
                  className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-base font-semibold text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#0F172A] mb-1.5">
                جملة التقدير
              </label>
              <input
                type="text"
                value={config.subtitle}
                onChange={(e) => setConfig((p) => ({ ...p, subtitle: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-base font-semibold text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
              <p className="text-sm font-bold text-[#0F172A]">الكبسولات (عدّل القيم أو أخفِ ما لا تحتاجه)</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-bold text-[#0F172A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showPoints}
                      onChange={(e) => setConfig((p) => ({ ...p, showPoints: e.target.checked }))}
                      className="h-4 w-4 accent-[#4A2C1D] cursor-pointer"
                    />
                    <span>النقاط</span>
                  </label>
                  <input
                    type="text"
                    value={config.pointsText}
                    disabled={!config.showPoints}
                    onChange={(e) => setConfig((p) => ({ ...p, pointsText: e.target.value }))}
                    className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-base font-semibold text-[#0F172A] disabled:opacity-45"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-bold text-[#0F172A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showParticipations}
                      onChange={(e) =>
                        setConfig((p) => ({ ...p, showParticipations: e.target.checked }))
                      }
                      className="h-4 w-4 accent-[#4A2C1D] cursor-pointer"
                    />
                    <span>المشاركات</span>
                  </label>
                  <input
                    type="text"
                    value={config.participationsText}
                    disabled={!config.showParticipations}
                    onChange={(e) =>
                      setConfig((p) => ({ ...p, participationsText: e.target.value }))
                    }
                    className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-base font-semibold text-[#0F172A] disabled:opacity-45"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-sm font-bold text-[#0F172A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showRank}
                      onChange={(e) => setConfig((p) => ({ ...p, showRank: e.target.checked }))}
                      className="h-4 w-4 accent-[#4A2C1D] cursor-pointer"
                    />
                    <span>الترتيب</span>
                  </label>
                  <input
                    type="text"
                    value={config.rankText}
                    disabled={!config.showRank}
                    onChange={(e) => setConfig((p) => ({ ...p, rankText: e.target.value }))}
                    className="w-full min-h-[40px] rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-base font-semibold text-[#0F172A] disabled:opacity-45"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-bold text-[#0F172A] mb-1.5">
                  توقيع المعلم
                </label>
                <input
                  type="text"
                  value={config.teacherSignature}
                  onChange={(e) => {
                    const val = e.target.value;
                    saveTeacherSignature(val);
                    setConfig((p) => ({ ...p, teacherSignature: val }));
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-base font-semibold text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-[#0F172A] mb-1.5">
                  التاريخ
                </label>
                <input
                  type="text"
                  value={config.dateText}
                  onChange={(e) => setConfig((p) => ({ ...p, dateText: e.target.value }))}
                  className="w-full min-h-[44px] rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 text-base font-semibold text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-[#F1F5F9] bg-[#F8FAFC] px-5 sm:px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-xl border border-[#DCE3EC] bg-white px-5 py-2.5 text-base font-bold text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
          >
            إلغاء
          </button>

          <button
            type="button"
            onClick={handleLaunchFullscreen}
            className="flex min-h-[48px] flex-1 sm:flex-initial items-center justify-center gap-2.5 rounded-xl bg-[#4A2C1D] px-6 sm:px-8 py-3 text-base sm:text-lg font-extrabold text-[#FAF5EB] shadow-sm hover:bg-[#3A2115] transition-colors cursor-pointer"
          >
            <Maximize2 className="h-5 w-5" />
            <span>عرض الشهادة ملء الشاشة</span>
          </button>
        </div>
      </div>
    </div>
  );
};
