export interface Verse {
  id: string;
  arabic: string;
  translation: string;
  audioUrl?: string;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  videoUrl?: string;
  description: string;
  isCompleted: boolean;
  isLocked: boolean;
  verses?: Verse[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorAvatar?: string;
  thumbnail: string;
  duration: string;
  lessonsCount: number;
  level: "Débutant" | "Intermédiaire" | "Avancé";
  category: string;
  progress: number;
  lessons: Lesson[];
}

