import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, AlertTriangle } from 'lucide-react';
import { playNoiseAlertChime } from '../utils/sound';
import { loadNoiseThreshold, saveNoiseThreshold } from '../utils/storage';

export const NoiseMeter: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [level, setLevel] = useState(0);
  const [threshold, setThreshold] = useState<number>(() => loadNoiseThreshold());
  const [alertChimeEnabled, setAlertChimeEnabled] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothedLevelRef = useRef(0);
  const lastChimeTimeRef = useRef(0);
  const thresholdRef = useRef(threshold);
  const chimeEnabledRef = useRef(alertChimeEnabled);

  useEffect(() => {
    thresholdRef.current = threshold;
    saveNoiseThreshold(threshold);
  }, [threshold]);

  useEffect(() => {
    chimeEnabledRef.current = alertChimeEnabled;
  }, [alertChimeEnabled]);

  const stopMeter = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    smoothedLevelRef.current = 0;
    setIsListening(false);
    setLevel(0);
  }, []);

  useEffect(() => {
    return () => {
      stopMeter();
    };
  }, [stopMeter]);

  const startMeter = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg('المتصفح الحالي لا يدعم الوصول إلى الميكروفون.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.75;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.fftSize);
      setIsListening(true);

      const update = () => {
        analyser.getByteTimeDomainData(dataArray);
        let sumSquares = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const normalized = (dataArray[i] - 128) / 128;
          sumSquares += normalized * normalized;
        }
        const rms = Math.sqrt(sumSquares / dataArray.length);
        const rawLevel = Math.min(100, Math.round(rms * 320));
        const smoothed = smoothedLevelRef.current * 0.72 + rawLevel * 0.28;
        smoothedLevelRef.current = smoothed;
        const rounded = Math.round(smoothed);
        setLevel(rounded);

        if (rounded >= thresholdRef.current && chimeEnabledRef.current) {
          const now = Date.now();
          if (now - lastChimeTimeRef.current > 3500) {
            lastChimeTimeRef.current = now;
            playNoiseAlertChime();
          }
        }

        rafRef.current = requestAnimationFrame(update);
      };

      rafRef.current = requestAnimationFrame(update);
    } catch {
      setErrorMsg('تعذّر تشغيل الميكروفون. تأكد من السماح للمتصفح باستخدام الميكروفون ثم أعد المحاولة.');
      stopMeter();
    }
  };

  const yellowThreshold = Math.max(25, Math.round(threshold * 0.65));
  const zone: 'green' | 'yellow' | 'red' =
    level >= threshold ? 'red' : level >= yellowThreshold ? 'yellow' : 'green';

  const zoneLabel =
    !isListening
      ? 'المقياس متوقف'
      : zone === 'red'
      ? 'مرتفع جدًا — هدوء من فضلكم'
      : zone === 'yellow'
      ? 'صوت متوسط'
      : 'الهدوء ممتاز';

  const barGradient =
    zone === 'red'
      ? 'from-[#10B981] via-[#F59E0B] to-[#E11D48]'
      : zone === 'yellow'
      ? 'from-[#10B981] to-[#F59E0B]'
      : 'from-[#0D9488] to-[#10B981]';

  return (
    <div className="space-y-5">
      {isListening && zone === 'red' && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 rounded-3xl border-2 border-[#E11D48] bg-[#FFF1F2] px-6 py-5 text-center shadow-md"
        >
          <AlertTriangle className="h-10 w-10 sm:h-12 sm:w-12 text-[#E11D48] shrink-0" />
          <span className="text-3xl sm:text-5xl font-black text-[#BE123C]">
            هدوء من فضلكم
          </span>
        </div>
      )}

      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-8 lg:p-10 space-y-8 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.08)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">مقياس الإزعاج الصفي</h2>
            <p className="mt-1 text-base sm:text-lg text-[#64748B]">
              يراقب مستوى صوت الصف عبر الميكروفون وينبّه عند ارتفاع الصوت
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAlertChimeEnabled((v) => !v)}
              className={`flex min-h-[46px] items-center gap-2 rounded-xl border px-4 py-2.5 text-sm sm:text-base font-bold transition-colors cursor-pointer ${
                alertChimeEnabled
                  ? 'border-[#99F6E4] bg-[#F0FDFA] text-[#0F766E]'
                  : 'border-[#DCE3EC] bg-[#F8FAFC] text-[#64748B]'
              }`}
            >
              {alertChimeEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              <span>{alertChimeEnabled ? 'تنبيه صوتي مفعّل' : 'التنبيه الصوتي صامت'}</span>
            </button>

            {!isListening ? (
              <button
                type="button"
                onClick={startMeter}
                className="flex min-h-[48px] flex-1 sm:flex-initial items-center justify-center gap-2.5 rounded-xl bg-gradient-to-l from-[#0D9488] to-[#0284C7] px-6 sm:px-7 py-3 text-lg sm:text-xl font-bold text-white shadow-sm hover:from-[#0F766E] hover:to-[#0369A1] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Mic className="h-5 w-5 sm:h-6 sm:w-6" />
                <span>تشغيل الميكروفون</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopMeter}
                className="flex min-h-[48px] flex-1 sm:flex-initial items-center justify-center gap-2.5 rounded-xl bg-[#E11D48] px-6 sm:px-7 py-3 text-lg sm:text-xl font-bold text-white shadow-sm hover:bg-[#BE123C] transition-colors cursor-pointer whitespace-nowrap"
              >
                <MicOff className="h-5 w-5 sm:h-6 sm:w-6" />
                <span>إيقاف المقياس</span>
              </button>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] px-5 py-4 text-base sm:text-lg font-medium text-[#BE123C]">
            {errorMsg}
          </div>
        )}

        <div className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span
              className={`text-xl sm:text-3xl font-extrabold ${
                !isListening
                  ? 'text-[#94A3B8]'
                  : zone === 'red'
                  ? 'text-[#E11D48]'
                  : zone === 'yellow'
                  ? 'text-[#D97706]'
                  : 'text-[#0D9488]'
              }`}
            >
              {zoneLabel}
            </span>
            <span className="text-3xl sm:text-4xl font-black text-[#0F172A] tabular-nums">
              {level}%
            </span>
          </div>

          <div className="relative h-16 sm:h-20 w-full overflow-hidden rounded-2xl border border-[#DCE3EC] bg-[#EEF2F7] shadow-inner">
            <div className="pointer-events-none absolute inset-0 z-10 flex justify-between px-4">
              <span className="h-full w-px bg-slate-900/5" />
              <span className="h-full w-px bg-slate-900/5" />
              <span className="h-full w-px bg-slate-900/5" />
            </div>

            <div
              className="absolute top-0 bottom-0 z-20 w-1 bg-[#0F172A]/75"
              style={{ right: `${threshold}%` }}
              title={`حد التنبيه: ${threshold}%`}
            />

            <div
              className={`h-full bg-gradient-to-l ${barGradient} transition-[width] duration-100 ease-out`}
              style={{ width: `${level}%` }}
            />
          </div>

          <div className="flex flex-wrap justify-between gap-2 text-xs sm:text-base font-bold text-[#64748B]">
            <span>هدوء تام (أخضر)</span>
            <span>متوسط (أصفر)</span>
            <span>حد التنبيه: {threshold}% (أحمر)</span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <label htmlFor="noise-threshold-slider" className="text-lg sm:text-xl font-bold text-[#0F172A]">
              حساسية التنبيه الأحمر: {threshold}%
            </label>
            <span className="text-xs sm:text-sm text-[#64748B]">
              اخفض الحد إذا كان الميكروفون بعيدًا، وارفعه إذا كان قريبًا
            </span>
          </div>
          <input
            id="noise-threshold-slider"
            type="range"
            min={25}
            max={95}
            step={1}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full h-3 accent-[#0D9488] cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
