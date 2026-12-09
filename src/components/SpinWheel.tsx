import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Play, Plus, Check, Users, Sparkles } from 'lucide-react';
import { Student } from '../types';
import { playTick, playWheelWin, playPointSound } from '../utils/sound';

interface SpinWheelProps {
  students: Student[];
  calledIds: string[];
  onMarkCalled: (studentId: string) => void;
  onResetCalled: () => void;
  onAwardPointFromWheel: (studentId: string) => void;
  onOpenStudentList: () => void;
}

// Rich, saturated jewel-enamel palette for maximum white-text legibility
const SLICE_THEMES = [
  { inner: '#0F766E', outer: '#0D9488', rim: '#115E59', text: '#FFFFFF' }, // Deep Teal
  { inner: '#1D4ED8', outer: '#2563EB', rim: '#1E40AF', text: '#FFFFFF' }, // Royal Sapphire
  { inner: '#B45309', outer: '#D97706', rim: '#92400E', text: '#FFFFFF' }, // Rich Amber Gold
  { inner: '#BE185D', outer: '#DB2777', rim: '#9D174D', text: '#FFFFFF' }, // Jewel Rose
  { inner: '#4338CA', outer: '#4F46E5', rim: '#3730A3', text: '#FFFFFF' }, // Deep Indigo
  { inner: '#047857', outer: '#059669', rim: '#065F46', text: '#FFFFFF' }, // Emerald
  { inner: '#0369A1', outer: '#0284C7', rim: '#075985', text: '#FFFFFF' }, // Ocean Blue
  { inner: '#6D28D9', outer: '#7C3AED', rim: '#5B21B6', text: '#FFFFFF' }, // Royal Violet
];

export const SpinWheel: React.FC<SpinWheelProps> = ({
  students,
  calledIds,
  onMarkCalled,
  onResetCalled,
  onAwardPointFromWheel,
  onOpenStudentList,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<HTMLDivElement | null>(null);
  const rotationRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<Student | null>(null);

  const calledSet = useMemo(() => new Set(calledIds), [calledIds]);

  const remainingStudents = useMemo(
    () => students.filter((s) => !calledSet.has(s.id)),
    [students, calledSet]
  );

  const calledStudents = useMemo(
    () => students.filter((s) => calledSet.has(s.id)),
    [students, calledSet]
  );

  const drawWheel = useCallback(
    (rotation: number) => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const cssSize = Math.max(240, Math.min(container.clientWidth, 550));
      const targetPx = Math.round(cssSize * dpr);

      if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssSize, cssSize);

      const cx = cssSize / 2;
      const cy = cssSize / 2;
      const bezelWidth = Math.max(16, cssSize * 0.042);
      const outerRadius = cssSize / 2 - bezelWidth - 10;
      const innerRadius = Math.max(34, outerRadius * 0.19);
      const count = remainingStudents.length;

      if (count === 0) {
        ctx.restore();
        return;
      }

      // Soft elevated ambient shadow
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius + bezelWidth, 0, Math.PI * 2);
      ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      // Brushed Platinum-Pearl Outer Bezel
      const bezelGrad = ctx.createLinearGradient(0, 0, cssSize, cssSize);
      bezelGrad.addColorStop(0, '#FFFFFF');
      bezelGrad.addColorStop(0.45, '#E2E8F0');
      bezelGrad.addColorStop(1, '#CBD5E1');
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius + bezelWidth, 0, Math.PI * 2);
      ctx.fillStyle = bezelGrad;
      ctx.fill();

      // Outer bezel crisp hairline
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius + bezelWidth, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
      ctx.stroke();

      // Precision Chronograph Tick Notches along outer bezel
      const tickCount = 48;
      for (let t = 0; t < tickCount; t++) {
        const angle = rotation + (t * Math.PI * 2) / tickCount;
        const r1 = outerRadius + bezelWidth * 0.72;
        const r2 = outerRadius + bezelWidth * 0.88;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * r1, cy + Math.sin(angle) * r1);
        ctx.lineTo(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
        ctx.lineWidth = t % 4 === 0 ? 1.8 : 1;
        ctx.strokeStyle = t % 4 === 0 ? 'rgba(15, 23, 42, 0.35)' : 'rgba(15, 23, 42, 0.15)';
        ctx.stroke();
      }

      // Inner Champagne-Gold Trim Ring
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius + 3.5, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#F59E0B';
      ctx.stroke();

      const sliceAngle = (Math.PI * 2) / count;

      for (let i = 0; i < count; i++) {
        const startAngle = rotation + i * sliceAngle;
        const endAngle = startAngle + sliceAngle;
        const theme = SLICE_THEMES[i % SLICE_THEMES.length];

        // Main luminous enamel slice gradient
        const sliceGrad = ctx.createRadialGradient(cx, cy, innerRadius, cx, cy, outerRadius);
        sliceGrad.addColorStop(0, theme.inner);
        sliceGrad.addColorStop(0.84, theme.outer);
        sliceGrad.addColorStop(1, theme.rim);

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, outerRadius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = sliceGrad;
        ctx.fill();

        // Crisp luminous slice separator
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.stroke();

        // Clean, chic, high-legibility upright radial typography anchored toward outer spacious zone
        const midAngle = startAngle + sliceAngle / 2;
        const norm = Math.atan2(Math.sin(midAngle), Math.cos(midAngle));
        const isRightHalf = Math.cos(norm) >= 0;

        const textOuterMargin = 20;
        const textInnerMargin = 16;
        const availableWidth = Math.max(48, outerRadius - innerRadius - textOuterMargin - textInnerMargin);
        const anchorRadius = outerRadius - textOuterMargin;
        const chordAtComfort =
          count === 1
            ? Math.min(36, cssSize * 0.07)
            : Math.max(12, Math.min(26, 2 * (outerRadius * 0.66) * Math.sin(sliceAngle / 2) * 0.64));
        const fontSize = Math.round(Math.max(12, Math.min(25, chordAtComfort)));

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(isRightHalf ? norm : norm + Math.PI);
        ctx.direction = 'rtl';
        ctx.font = `700 ${fontSize}px Alexandria, Tahoma, sans-serif`;
        ctx.textAlign = isRightHalf ? 'right' : 'left';
        ctx.textBaseline = 'middle';

        const label = remainingStudents[i].name;
        const textX = isRightHalf ? anchorRadius : -anchorRadius;

        // Subtle crisp dark halo contour for razor-sharp edge contrast without clutter
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.lineWidth = Math.max(2.5, fontSize * 0.16);
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.36)';
        ctx.strokeText(label, textX, 0, availableWidth);

        // Pure crisp white foreground text
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(label, textX, 0, availableWidth);
        ctx.restore();
      }

      // Concentric Frosted-Glass Guide Ring inside slices
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius * 0.91, 0, Math.PI * 2);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.stroke();

      // Subtle upper crystal sheen overlay (static in world space so it feels like glass!)
      const sheenGrad = ctx.createLinearGradient(cx, cy - outerRadius, cx, cy + outerRadius * 0.4);
      sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
      sheenGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.04)');
      sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
      ctx.fillStyle = sheenGrad;
      ctx.fill();

      // Gold-Brass Studs on bezel at slice boundaries
      const studRadius = outerRadius + bezelWidth * 0.48;
      const studSize = Math.max(3.2, bezelWidth * 0.2);
      for (let i = 0; i < count; i++) {
        const angle = rotation + i * sliceAngle;
        const px = cx + Math.cos(angle) * studRadius;
        const py = cy + Math.sin(angle) * studRadius;

        ctx.beginPath();
        ctx.arc(px, py, studSize, 0, Math.PI * 2);
        ctx.fillStyle = '#F59E0B';
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
      }

      // Sculpted Center Pearl & Gold Spin Hub
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, innerRadius + 4, 0, Math.PI * 2);
      ctx.shadowColor = 'rgba(15, 23, 42, 0.24)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      const hubGrad = ctx.createRadialGradient(
        cx - innerRadius * 0.25,
        cy - innerRadius * 0.25,
        2,
        cx,
        cy,
        innerRadius
      );
      hubGrad.addColorStop(0, '#FFFFFF');
      hubGrad.addColorStop(0.7, '#F1F5F9');
      hubGrad.addColorStop(1, '#CBD5E1');

      ctx.beginPath();
      ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
      ctx.fillStyle = hubGrad;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#0D9488';
      ctx.stroke();

      // Inner accent circle + "أدر" label inside center hub
      ctx.beginPath();
      ctx.arc(cx, cy, innerRadius * 0.72, 0, Math.PI * 2);
      ctx.fillStyle = '#0F172A';
      ctx.fill();

      ctx.save();
      ctx.font = `800 ${Math.round(Math.max(12, innerRadius * 0.48))}px Alexandria, Tahoma, sans-serif`;
      ctx.fillStyle = '#FDE68A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('أدر', cx, cy + 1);
      ctx.restore();

      ctx.restore();
    },
    [remainingStudents]
  );

  useEffect(() => {
    drawWheel(rotationRef.current);
  }, [drawWheel]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(() => {
      drawWheel(rotationRef.current);
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [drawWheel]);

  const nudgePointer = () => {
    const el = pointerRef.current;
    if (!el) return;
    el.style.transform = 'rotate(-14deg)';
    window.setTimeout(() => {
      if (pointerRef.current) {
        pointerRef.current.style.transform = 'rotate(0deg)';
      }
    }, 65);
  };

  const handleSpin = () => {
    if (isSpinning || remainingStudents.length === 0) return;

    if (remainingStudents.length === 1) {
      const onlyStudent = remainingStudents[0];
      setIsSpinning(true);
      const startRot = rotationRef.current;
      const targetRot = startRot + Math.PI * 4;
      const duration = 1700;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = startRot + (targetRot - startRot) * eased;
        rotationRef.current = current;
        drawWheel(current);

        if (progress < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          setIsSpinning(false);
          playWheelWin();
          setWinner(onlyStudent);
        }
      };
      animFrameRef.current = requestAnimationFrame(step);
      return;
    }

    const count = remainingStudents.length;
    const sliceAngle = (Math.PI * 2) / count;
    const targetIndex = Math.floor(Math.random() * count);
    const chosenStudent = remainingStudents[targetIndex];

    // Pointer is at 3 o'clock (0 radians) for natural horizontal RTL alignment
    const sliceOffset = 0.25 + Math.random() * 0.5;
    const desiredCenterAngle = (targetIndex + sliceOffset) * sliceAngle;

    const currentRot = rotationRef.current;
    const baseTargetMod = ((-desiredCenterAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const currentMod = ((currentRot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let deltaMod = baseTargetMod - currentMod;
    if (deltaMod <= 0) deltaMod += Math.PI * 2;

    const extraSpins = (6 + Math.floor(Math.random() * 3)) * Math.PI * 2;
    const finalRot = currentRot + extraSpins + deltaMod;

    const duration = 4200;
    const startTime = performance.now();
    let lastSliceUnderPointer = -1;

    setIsSpinning(true);
    setWinner(null);

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      const current = currentRot + (finalRot - currentRot) * eased;

      rotationRef.current = current;
      drawWheel(current);

      const relAngle = ((0 - current) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const sliceUnderPointer = Math.floor(relAngle / sliceAngle) % count;
      if (sliceUnderPointer !== lastSliceUnderPointer) {
        if (lastSliceUnderPointer !== -1) {
          playTick();
          nudgePointer();
        }
        lastSliceUnderPointer = sliceUnderPointer;
      }

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        playWheelWin();
        setWinner(chosenStudent);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  };

  const handleConfirmWinner = (awardPoint: boolean) => {
    if (!winner) return;
    if (awardPoint) {
      playPointSound(true);
      onAwardPointFromWheel(winner.id);
    }
    onMarkCalled(winner.id);
    setWinner(null);
  };

  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white p-8 sm:p-12 text-center min-h-[400px] shadow-[0_4px_20px_-6px_rgba(15,23,42,0.08)]">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
          <Users className="h-8 w-8" />
        </div>
        <h2 className="text-2xl font-bold text-[#0F172A]">قائمة الطلاب فارغة</h2>
        <p className="mt-2 max-w-md text-base sm:text-lg text-[#64748B]">
          أضف أسماء الطلاب أولاً لتظهر أسماؤهم على عجلة الاختيار.
        </p>
        <button
          type="button"
          onClick={onOpenStudentList}
          className="mt-6 rounded-xl bg-[#0D9488] px-7 py-3.5 text-lg font-bold text-white shadow-sm hover:bg-[#0F766E] transition-colors cursor-pointer"
        >
          إضافة قائمة الطلاب
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
      <div className="lg:col-span-8 flex flex-col items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-8 shadow-[0_4px_24px_-6px_rgba(15,23,42,0.08)] relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(13, 148, 136, 0.05) 0%, rgba(37, 99, 235, 0.03) 38%, transparent 70%)',
          }}
        />

        {remainingStudents.length > 0 ? (
          <>
            <div className="relative z-10 flex items-center justify-center w-full max-w-[340px] sm:max-w-[460px] lg:max-w-[540px]">
              {/* Wheel Canvas */}
              <div ref={containerRef} className="w-full aspect-square flex items-center justify-center">
                <canvas
                  ref={canvasRef}
                  onClick={handleSpin}
                  className={`w-full h-full ${isSpinning ? 'cursor-wait' : 'cursor-pointer'}`}
                  aria-label="عجلة اختيار الطلاب"
                />
              </div>

              {/* Right-Side (3 o'clock) Champagne-Gold & Midnight Precision Pointer */}
              <div
                ref={pointerRef}
                className="pointer-events-none absolute -right-2 sm:-right-3 top-1/2 -translate-y-1/2 z-20 drop-shadow-lg transition-transform duration-75 origin-right"
                aria-hidden="true"
              >
                <svg className="h-11 w-14 sm:h-14 sm:w-16" viewBox="0 0 64 48" fill="none">
                  <path
                    d="M4 24L38 7C44.5 3.8 52.5 4.2 57.5 9.2C61.2 12.9 62.5 18.4 62.5 24C62.5 29.6 61.2 35.1 57.5 38.8C52.5 43.8 44.5 44.2 38 41L4 24Z"
                    fill="#0F172A"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                  />
                  <path d="M12 24L38 12.5V35.5L12 24Z" fill="#0D9488" opacity="0.25" />
                  <circle cx="45" cy="24" r="6.5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="1.8" />
                </svg>
              </div>
            </div>

            <div className="relative z-10 mt-6 flex w-full sm:w-auto flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning}
                className="flex min-h-[54px] items-center justify-center gap-3 rounded-2xl bg-gradient-to-l from-[#0D9488] to-[#0284C7] px-9 sm:px-11 py-3.5 text-xl sm:text-2xl font-extrabold text-white shadow-lg shadow-[#0D9488]/25 hover:from-[#0F766E] hover:to-[#0369A1] disabled:opacity-60 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
              >
                <Play className="h-6 w-6 fill-current" />
                <span>{isSpinning ? 'جاري السحب...' : 'أدر العجلة'}</span>
              </button>

              <button
                type="button"
                onClick={onResetCalled}
                disabled={isSpinning || calledStudents.length === 0}
                className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-[#DCE3EC] bg-[#F8FAFC] px-6 py-3.5 text-lg sm:text-xl font-bold text-[#0F172A] hover:bg-[#EFF4F9] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-5 w-5" />
                <span>ابدأ من جديد</span>
              </button>
            </div>
          </>
        ) : (
          <div className="relative z-10 flex flex-col items-center justify-center py-12 sm:py-16 text-center max-w-md">
            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#0D9488]/10 text-[#0D9488]">
              <Sparkles className="h-10 w-10" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              أجاب جميع الطلاب!
            </h2>
            <p className="mt-3 text-lg sm:text-xl text-[#64748B] leading-relaxed">
              تم اختيار كل الأسماء في هذه الجولة ({students.length} طالب). يمكنك البدء بجولة جديدة الآن.
            </p>
            <button
              type="button"
              onClick={onResetCalled}
              className="mt-8 flex items-center gap-3 rounded-2xl bg-gradient-to-l from-[#0D9488] to-[#0284C7] px-8 py-4 text-xl font-extrabold text-white shadow-lg shadow-[#0D9488]/25 hover:from-[#0F766E] hover:to-[#0369A1] transition-colors cursor-pointer"
            >
              <RotateCcw className="h-6 w-6" />
              <span>ابدأ من جديد</span>
            </button>
          </div>
        )}
      </div>

      {/* Side / Stacked Selection Roster */}
      <div className="lg:col-span-4 flex flex-col rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-6 space-y-5 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.08)]">
        <div className="border-b border-[#F1F5F9] pb-4">
          <h3 className="text-xl font-bold text-[#0F172A]">سجل الاختيار</h3>
          <div className="mt-1.5 flex items-center gap-2 text-sm sm:text-base text-[#64748B] tabular-nums">
            <span>المتبقي: {remainingStudents.length}</span>
            <span className="text-[#CBD5E1]" aria-hidden="true">·</span>
            <span>تم اختيارهم: {calledStudents.length}</span>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto max-h-[340px] lg:max-h-[460px] pl-1">
          <div>
            <h4 className="text-sm font-bold text-[#64748B] mb-2.5">
              لم يخرج اسمهم بعد ({remainingStudents.length})
            </h4>
            {remainingStudents.length === 0 ? (
              <p className="text-sm text-[#94A3B8]">لا يوجد أسماء متبقية</p>
            ) : (
              <ul className="space-y-2">
                {remainingStudents.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between rounded-xl border border-[#E2E8F0]/80 bg-[#F8FAFC] px-4 py-2.5 text-base sm:text-lg font-bold text-[#0F172A]"
                  >
                    <span>{s.name}</span>
                    <span className="text-sm font-semibold text-[#64748B] tabular-nums">
                      {s.points} ن
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {calledStudents.length > 0 && (
            <div className="pt-4 border-t border-[#F1F5F9]">
              <h4 className="text-sm font-bold text-[#64748B] mb-2.5">
                شاركوا في هذه الجولة ({calledStudents.length})
              </h4>
              <ul className="space-y-1.5">
                {calledStudents.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between rounded-xl bg-[#F1F5F9]/70 px-4 py-2 text-base text-[#94A3B8] line-through"
                  >
                    <span>{s.name}</span>
                    <Check className="h-4 w-4 text-[#0D9488]" />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onResetCalled}
          disabled={isSpinning || calledStudents.length === 0}
          className="w-full min-h-[46px] flex items-center justify-center gap-2 rounded-xl border border-[#DCE3EC] bg-[#F8FAFC] px-4 py-2.5 text-base font-bold text-[#0F172A] hover:bg-[#EFF4F9] disabled:opacity-45 transition-colors cursor-pointer"
        >
          <RotateCcw className="h-5 w-5" />
          <span>ابدأ من جديد</span>
        </button>
      </div>

      {/* Winner Spotlight Modal */}
      {winner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl rounded-3xl border-2 border-[#0D9488] bg-white p-6 sm:p-10 text-center shadow-2xl">
            <p className="text-base sm:text-lg font-bold text-[#0D9488]">الطالب المختار</p>
            <h3 className="mt-3 text-3xl sm:text-5xl font-black text-[#0F172A] leading-tight break-words">
              {winner.name}
            </h3>
            <p className="mt-3 text-base sm:text-lg text-[#64748B] tabular-nums">
              نقاطه الحالية: {winner.points} نقطة
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleConfirmWinner(true)}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#0D9488] to-[#0284C7] px-7 py-3.5 text-lg sm:text-xl font-bold text-white shadow-sm hover:from-[#0F766E] hover:to-[#0369A1] transition-all cursor-pointer"
              >
                <Plus className="h-6 w-6" />
                <span>إضافة نقطة (+1) وإكمال</span>
              </button>

              <button
                type="button"
                onClick={() => handleConfirmWinner(false)}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[#DCE3EC] bg-[#F8FAFC] px-7 py-3.5 text-lg sm:text-xl font-bold text-[#0F172A] hover:bg-[#EFF4F9] transition-colors cursor-pointer"
              >
                <Check className="h-6 w-6" />
                <span>تم الاختيار بدون نقطة</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
