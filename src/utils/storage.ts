import { Student, StudentGroup } from '../types';

const KEYS = {
  INITIALIZED: 'classroom_ctrl_initialized_v1',
  STUDENTS: 'classroom_ctrl_students_v1',
  CALLED_IDS: 'classroom_ctrl_called_ids_v1',
  GROUPS: 'classroom_ctrl_groups_v1',
  GROUP_COUNT: 'classroom_ctrl_group_count_v1',
  TEACHER_SIG: 'classroom_ctrl_teacher_sig_v1',
  NOISE_THRESHOLD: 'classroom_ctrl_noise_threshold_v1',
};

export const DEFAULT_SAMPLE_NAMES = [
  'سعد العتيبي',
  'عبدالله القحطاني',
  'نورة الدوسري',
  'فهد الحربي',
  'سارة الغامدي',
  'خالد الشمري',
  'ريم المطيري',
  'عمر الزهراني',
  'لمى السبيعي',
  'يوسف الشهري',
];

function createId(index: number): string {
  return `stu_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 7)}`;
}

export function loadInitialStudents(): Student[] {
  try {
    const initialized = localStorage.getItem(KEYS.INITIALIZED);
    const raw = localStorage.getItem(KEYS.STUDENTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((item, idx) => ({
          id: typeof item.id === 'string' ? item.id : createId(idx),
          name: String(item.name || '').trim(),
          points: Number.isFinite(Number(item.points)) ? Number(item.points) : 0,
          participations: Number.isFinite(Number(item.participations)) ? Math.max(0, Number(item.participations)) : 0,
        })).filter((s) => s.name.length > 0);
      }
    }
    if (!initialized) {
      const initial: Student[] = DEFAULT_SAMPLE_NAMES.map((name, idx) => ({
        id: createId(idx),
        name,
        points: 0,
        participations: 0,
      }));
      localStorage.setItem(KEYS.INITIALIZED, '1');
      localStorage.setItem(KEYS.STUDENTS, JSON.stringify(initial));
      return initial;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveStudents(students: Student[]) {
  try {
    localStorage.setItem(KEYS.INITIALIZED, '1');
    localStorage.setItem(KEYS.STUDENTS, JSON.stringify(students));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCalledIds(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.CALLED_IDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveCalledIds(ids: string[]) {
  try {
    localStorage.setItem(KEYS.CALLED_IDS, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadGroups(): StudentGroup[] {
  try {
    const raw = localStorage.getItem(KEYS.GROUPS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveGroups(groups: StudentGroup[]) {
  try {
    localStorage.setItem(KEYS.GROUPS, JSON.stringify(groups));
  } catch {
    // Ignore storage errors
  }
}

export function loadGroupCount(): number {
  try {
    const raw = localStorage.getItem(KEYS.GROUP_COUNT);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 2 && num <= 12 ? num : 4;
  } catch {
    return 4;
  }
}

export function saveGroupCount(count: number) {
  try {
    localStorage.setItem(KEYS.GROUP_COUNT, String(count));
  } catch {
    // Ignore storage errors
  }
}

export function loadTeacherSignature(): string {
  try {
    return localStorage.getItem(KEYS.TEACHER_SIG) || 'معلم المادة';
  } catch {
    return 'معلم المادة';
  }
}

export function saveTeacherSignature(sig: string) {
  try {
    localStorage.setItem(KEYS.TEACHER_SIG, sig);
  } catch {
    // Ignore storage errors
  }
}

export function loadNoiseThreshold(): number {
  try {
    const raw = localStorage.getItem(KEYS.NOISE_THRESHOLD);
    const num = Number(raw);
    return Number.isFinite(num) && num >= 20 && num <= 95 ? num : 72;
  } catch {
    return 72;
  }
}

export function saveNoiseThreshold(val: number) {
  try {
    localStorage.setItem(KEYS.NOISE_THRESHOLD, String(val));
  } catch {
    // Ignore storage errors
  }
}

export function mergeStudentNamesPreservingStats(rawText: string, existingStudents: Student[]): Student[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  // Deduplicate exact repeated names gracefully or keep unique order
  const seen = new Set<string>();
  const uniqueNames: string[] = [];
  for (const name of lines) {
    if (!seen.has(name)) {
      seen.add(name);
      uniqueNames.push(name);
    }
  }

  const existingByName = new Map<string, Student>();
  for (const st of existingStudents) {
    existingByName.set(st.name.trim(), st);
  }

  return uniqueNames.map((name, idx) => {
    const prev = existingByName.get(name);
    if (prev) {
      return prev;
    }
    return {
      id: createId(idx),
      name,
      points: 0,
      participations: 0,
    };
  });
}
