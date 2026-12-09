import React, { useState } from 'react';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Plus, Minus, Bell } from 'lucide-react';

interface ActivityTimerProps {
  totalSeconds: number;
  remainingSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
  onSetMinutes: (minutes: number) => void;
  onAdjustSeconds: (delta: number) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onDismissFinish: () => void;
}

const PRESET_MINUTES = [1, 2, 3, 5, 10, 15, 20];

export const ActivityTimer: React.FC<ActivityTimerProps> = ({
  totalSeconds,
  remainingSeconds,
  isRunning,
  isFinished,
  onSetMinutes,
  onAdjustSeconds,
  onToggleRun,
  onReset,
  onDismissFinish,
}) => {
  const [fullscreen, setFullscreen] = useState(false);

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const progressRatio = totalSeconds > 0 ? Math.max(0, Math.min(1, remainingSeconds / totalSeconds)) : 0;
  const progressPct = progressRatio * 100;
  const isWarning = remainingSeconds > 0 && remainingSeconds <= 15;

  return (
    <div
      className={`flex flex-col items-center justify-between border border-[#E2E8F0] bg-white p-5 sm:p-8 lg:p-10 shadow-[0_4px_24px_-6px_rgba(15,23,42,0.08)] ${
        fullscreen
          ? 'fixed inset-0 z-50 rounded-none border-none justify-center gap-6 overflow-y-auto'
          : 'rounded-3xl min-h-[480px]'
      }`}
    >
      <div className="w-full flex flex-wrap items-center justify-between gap-3 max-w-4xl">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">مؤقت النشاط</h2>
          <p className="text-sm sm:text-base text-[#64748B]">اختر الدقائق واضغط بدء للتشغيل على السبورة</p>
        </div>

        <button
          type="button"
          onClick={() => setFullscreen((v) => !v)}
          className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DCE3EC] bg-[#F8FAFC] px-4 py-2 text-sm sm:text-base font-bold text-[#0F172A] hover:bg-[#EFF4F9] transition-colors cursor-pointer"
        >
          {fullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          <span>{fullscreen ? 'إنهاء ملء الشاشة' : 'ملء الشاشة'}</span>
        </button>
      </div>

      {isFinished && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-center gap-4 rounded-2xl border-2 border-[#E11D48] bg-[#FFF1F2] px-6 py-4 text-center"
        >
          <Bell className="h-7 w-7 sm:h-8 sm:w-8 text-[#E11D48]" />
          <span className="text-2xl sm:text-3xl font-black text-[#BE123C]">انتهى الوقت!</span>
          <button
            type="button"
            onClick={onDismissFinish}
            className="min-h-[40px] rounded-xl bg-[#E11D48] px-5 py-1.5 text-base font-bold text-white hover:bg-[#BE123C] cursor-pointer"
          >
            حسناً
          </button>
        </div>
      )}

      <div className="w-full max-w-3xl flex flex-col items-center my-4 sm:my-6">
        <div
          dir="ltr"
          className={`font-black tabular-nums leading-none tracking-tight select-none transition-colors ${
            fullscreen
              ? 'text-[clamp(4.5rem,18vw,13rem)]'
              : 'text-[clamp(4.25rem,15vw,9.5rem)]'
          } ${
            isFinished || isWarning ? 'text-[#E11D48]' : 'text-[#0F172A]'
          }`}
        >
          {formatted}
        </div>

        <div className="mt-6 h-4 sm:h-5 w-full overflow-hidden rounded-full bg-[#EEF2F7] border border-[#DCE3EC]">
          <div
            className={`h-full transition-all duration-300 ${
              isFinished || isWarning
                ? 'bg-[#E11D48]'
                : 'bg-gradient-to-l from-[#0D9488] to-[#0284C7]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="w-full max-w-4xl space-y-5">
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            onClick={onToggleRun}
            disabled={remainingSeconds === 0}
            className={`flex min-h-[54px] items-center justify-center gap-3 rounded-2xl px-8 sm:px-10 py-3.5 text-xl sm:text-2xl font-extrabold text-white shadow-sm transition-all cursor-pointer disabled:opacity-45 ${
              isRunning
                ? 'bg-[#D97706] hover:bg-[#B45309]'
                : 'bg-gradient-to-l from-[#0D9488] to-[#0284C7] hover:from-[#0F766E] hover:to-[#0369A1]'
            }`}
          >
            {isRunning ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current" />}
            <span>{isRunning ? 'إيقاف مؤقت' : 'ابدأ المؤقت'}</span>
          </button>

          <div className="grid grid-cols-3 sm:flex items-center gap-2">
            <button
              type="button"
              onClick={onReset}
              className="flex min-h-[52px] items-center justify-center gap-1.5 rounded-2xl border border-[#DCE3EC] bg-[#F8FAFC] px-4 sm:px-6 py-3 text-base sm:text-lg font-bold text-[#0F172A] hover:bg-[#EFF4F9] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-5 w-5" />
              <span>ضبط</span>
            </button>

            <button
              type="button"
              onClick={() => onAdjustSeconds(60)}
              className="flex min-h-[52px] items-center justify-center gap-1 rounded-2xl border border-[#DCE3EC] bg-white px-4 py-3 text-base sm:text-lg font-bold text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
            >
              <Plus className="h-5 w-5" />
              <span>دقيقة</span>
            </button>

            <button
              type="button"
              onClick={() => onAdjustSeconds(-60)}
              disabled={remainingSeconds < 60}
              className="flex min-h-[52px] items-center justify-center gap-1 rounded-2xl border border-[#DCE3EC] bg-white px-4 py-3 text-base sm:text-lg font-bold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-40 cursor-pointer"
            >
              <Minus className="h-5 w-5" />
              <span>دقيقة</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <span className="text-sm sm:text-base font-bold text-[#64748B] ml-1 w-full sm:w-auto text-center">
            اختيار سريع:
          </span>
          {PRESET_MINUTES.map((m) => {
            const active = totalSeconds === m * 60 && !isRunning;
            return (
              <button
                key={m}
                type="button"
                onClick={() => onSetMinutes(m)}
                className={`min-h-[44px] rounded-xl border px-4 py-2 text-base sm:text-lg font-bold tabular-nums transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0F172A] bg-[#0F172A] text-white'
                    : 'border-[#DCE3EC] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EFF4F9]'
                }`}
              >
                {m} {m === 1 ? 'دقيقة' : m === 2 ? 'دقيقتان' : m <= 10 ? 'دقائق' : 'دقيقة'}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
