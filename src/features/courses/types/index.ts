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

export const mockCourses: Course[] = [
  {
    id: "1",
    title: "Tajweed - Les règles de récitation",
    description: "Apprenez les règles fondamentales du Tajweed pour une récitation correcte du Coran. Ce cours couvre tous les aspects essentiels de la prononciation arabe.",
    instructor: "Sheikh Ahmed",
    thumbnail: "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=800",
    duration: "12h 30min",
    lessonsCount: 24,
    level: "Débutant",
    category: "Tajweed",
    progress: 45,
    lessons: [
      { id: "1-1", title: "Introduction au Tajweed", duration: "15:00", description: "Découvrez l'importance du Tajweed dans la récitation coranique.", isCompleted: true, isLocked: false },
      { id: "1-2", title: "Les points d'articulation (Makharij)", duration: "25:00", description: "Apprenez les différents points d'articulation des lettres arabes.", isCompleted: true, isLocked: false },
      { id: "1-3", title: "Les caractéristiques des lettres (Sifat)", duration: "30:00", description: "Étudiez les caractéristiques intrinsèques de chaque lettre.", isCompleted: false, isLocked: false },
      { id: "1-4", title: "La prolongation (Madd)", duration: "20:00", description: "Maîtrisez les règles de prolongation dans la récitation.", isCompleted: false, isLocked: false },
      { id: "1-5", title: "L'assimilation (Idgham)", duration: "25:00", description: "Comprenez les règles d'assimilation des lettres.", isCompleted: false, isLocked: true },
      { id: "1-6", title: "Le voilement (Ikhfa)", duration: "20:00", description: "Apprenez les règles du voilement nasal.", isCompleted: false, isLocked: true },
    ]
  },
  {
    id: "2",
    title: "Mémorisation - Juz Amma",
    description: "Programme complet pour mémoriser le 30ème Juz du Coran avec des techniques éprouvées et un suivi personnalisé.",
    instructor: "Ustadha Fatima",
    thumbnail: "https://images.unsplash.com/photo-1585036156171-384164a8c675?w=800",
    duration: "20h 00min",
    lessonsCount: 37,
    level: "Débutant",
    category: "Mémorisation",
    progress: 20,
    lessons: [
      { id: "2-1", title: "Sourate Al-Fatiha", duration: "30:00", description: "Mémorisez la sourate d'ouverture du Coran.", isCompleted: true, isLocked: false },
      { id: "2-2", title: "Sourate An-Nas", duration: "20:00", description: "Apprenez cette sourate de protection.", isCompleted: false, isLocked: false },
      { id: "2-3", title: "Sourate Al-Falaq", duration: "20:00", description: "Mémorisez cette sourate de refuge.", isCompleted: false, isLocked: false },
      { id: "2-4", title: "Sourate Al-Ikhlas", duration: "15:00", description: "Étudiez la sourate sur l'unicité divine.", isCompleted: false, isLocked: true },
    ]
  },
  {
    id: "3",
    title: "Arabe Coranique - Niveau 1",
    description: "Initiez-vous à la langue arabe du Coran. Apprenez le vocabulaire essentiel et la grammaire de base.",
    instructor: "Dr. Mohammed",
    thumbnail: "https://images.unsplash.com/photo-1579017331263-ef82f0bbc748?w=800",
    duration: "15h 45min",
    lessonsCount: 30,
    level: "Débutant",
    category: "Langue Arabe",
    progress: 0,
    lessons: [
      { id: "3-1", title: "L'alphabet arabe", duration: "45:00", description: "Apprenez les 28 lettres de l'alphabet arabe.", isCompleted: false, isLocked: false },
      { id: "3-2", title: "Les voyelles courtes", duration: "30:00", description: "Maîtrisez les voyelles courtes (harakât).", isCompleted: false, isLocked: true },
      { id: "3-3", title: "Les voyelles longues", duration: "30:00", description: "Apprenez les voyelles longues (madd).", isCompleted: false, isLocked: true },
    ]
  }
];
