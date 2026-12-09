export type TabId = 'wheel' | 'points' | 'noise' | 'groups' | 'timer';

export interface Student {
  id: string;
  name: string;
  points: number;
  participations: number;
}

export interface StudentGroup {
  id: number;
  name: string;
  colorIndex: number;
  students: Student[];
}

export type StudentGender = 'male' | 'female';

export interface CertificateConfig {
  studentId: string;
  gender: StudentGender;
  studentName: string;
  title: string;
  subtitle: string;
  pointsText: string;
  participationsText: string;
  rankText: string;
  showPoints: boolean;
  showParticipations: boolean;
  showRank: boolean;
  teacherSignature: string;
  dateText: string;
}
