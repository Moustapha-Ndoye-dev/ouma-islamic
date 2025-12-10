import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  CheckCircle2,
  Clock,
  FileText,
  Headphones,
  Video,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

// Mock lesson data
const lessonData = {
  id: "1",
  title: "Les règles du Noon Sakinah",
  description: "Dans cette leçon, nous allons étudier en détail les règles du Noon Sakinah (نون ساكنة) et du Tanween. Ces règles sont fondamentales pour une récitation correcte du Coran.",
  duration: "25 min",
  videoUrl: "/placeholder.svg",
  audioUrl: "#",
  content: `
    <h2>Introduction au Noon Sakinah</h2>
    <p>Le Noon Sakinah (نون ساكنة) est une lettre Noon sans voyelle. Elle peut apparaître au milieu ou à la fin d'un mot. Le Tanween (ً ٍ ٌ) représente un Noon Sakinah à la fin d'un nom.</p>
    
    <h3>Les quatre règles principales</h3>
    
    <h4>1. Idhgham (الإدغام)</h4>
    <p>L'assimilation complète ou partielle du Noon dans la lettre suivante. Cela se produit avec les lettres: ي ر م ل و ن</p>
    
    <h4>2. Iqlab (الإقلاب)</h4>
    <p>La transformation du Noon en Meem lorsqu'il est suivi de la lettre Ba (ب). On prononce alors un Meem avec ghunna.</p>
    
    <h4>3. Ikhfa (الإخفاء)</h4>
    <p>La dissimulation du Noon avec une nasalité (ghunna) de deux temps. Cela se produit avec 15 lettres spécifiques.</p>
    
    <h4>4. Izhar (الإظهار)</h4>
    <p>La prononciation claire du Noon sans aucune modification. Cela se produit avec les lettres gutturales: ء ه ع ح غ خ</p>
  `,
  arabicText: "إِنَّ الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ كَانَتْ لَهُمْ جَنَّاتُ الْفِرْدَوْسِ نُزُلًا",
  transliteration: "Inna allatheena amanoo waAAamiloo assalihati kanat lahum jannatu alfirdawsi nuzulan",
  translation: "Ceux qui croient et accomplissent de bonnes œuvres auront pour résidence les Jardins du Paradis.",
  courseId: "1",
  courseTitle: "Initiation à la lecture du Coran",
  moduleTitle: "Module 3: Les règles du Tajwid",
  isCompleted: false,
  previousLesson: { id: "prev", title: "Introduction au Tajwid" },
  nextLesson: { id: "next", title: "Les règles du Meem Sakinah" },
};

const LessonDetail = () => {
  const { courseId, lessonId } = useParams();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(35);
  const [isCompleted, setIsCompleted] = useState(lessonData.isCompleted);
  const [showLessons, setShowLessons] = useState(false);
  const [activeTab, setActiveTab] = useState("video");

  const handleMarkComplete = () => {
    setIsCompleted(!isCompleted);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            to={`/course/${courseId}`}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="hidden sm:inline">{lessonData.courseTitle}</span>
          </Link>

          <div className="flex items-center gap-3">
            <Button
              variant={isCompleted ? "default" : "outline"}
              size="sm"
              onClick={handleMarkComplete}
              className={isCompleted ? "bg-green-600 hover:bg-green-700" : ""}
            >
              <CheckCircle2 className={cn("w-4 h-4 mr-2", isCompleted && "fill-white")} />
              {isCompleted ? "Terminée" : "Marquer comme terminée"}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {/* Media Section */}
          <div className="bg-black">
            <div className="container mx-auto">
              {/* Video Player */}
              <div className="relative aspect-video max-h-[60vh]">
                <img
                  src={lessonData.videoUrl}
                  alt={lessonData.title}
                  className="w-full h-full object-contain"
                />
                
                {/* Play Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="w-20 h-20 rounded-full bg-white/90 hover:bg-white flex items-center justify-center transition-transform hover:scale-110"
                  >
                    {isPlaying ? (
                      <Pause className="w-8 h-8 text-primary" />
                    ) : (
                      <Play className="w-8 h-8 text-primary ml-1" />
                    )}
                  </button>
                </div>

                {/* Video Controls */}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                  {/* Progress Bar */}
                  <div className="mb-3">
                    <Progress value={progress} className="h-1 cursor-pointer" />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="text-white hover:text-primary transition-colors"
                      >
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                      </button>
                      <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="text-white hover:text-primary transition-colors"
                      >
                        {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                      </button>
                      <span className="text-white text-sm">8:45 / 25:00</span>
                    </div>
                    <button className="text-white hover:text-primary transition-colors">
                      <Maximize className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="container mx-auto px-4 py-6">
            {/* Lesson Header */}
            <div className="mb-6">
              <p className="text-sm text-primary font-medium mb-1">
                {lessonData.moduleTitle}
              </p>
              <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-2">
                {lessonData.title}
              </h1>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {lessonData.duration}
                </div>
              </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
              <TabsList className="grid w-full grid-cols-4 max-w-lg">
                <TabsTrigger value="video" className="gap-2">
                  <Video className="w-4 h-4" />
                  <span className="hidden sm:inline">Vidéo</span>
                </TabsTrigger>
                <TabsTrigger value="audio" className="gap-2">
                  <Headphones className="w-4 h-4" />
                  <span className="hidden sm:inline">Audio</span>
                </TabsTrigger>
                <TabsTrigger value="text" className="gap-2">
                  <FileText className="w-4 h-4" />
                  <span className="hidden sm:inline">Texte</span>
                </TabsTrigger>
                <TabsTrigger value="quran" className="gap-2">
                  <BookOpen className="w-4 h-4" />
                  <span className="hidden sm:inline">Coran</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="video" className="mt-6">
                <div className="prose prose-lg max-w-none dark:prose-invert">
                  <p className="text-muted-foreground">{lessonData.description}</p>
                </div>
              </TabsContent>

              <TabsContent value="audio" className="mt-6">
                <div className="neu-card p-6">
                  <h3 className="font-serif font-bold text-lg mb-4">Récitation audio</h3>
                  <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                    </button>
                    <div className="flex-1">
                      <Progress value={progress} className="h-2 mb-2" />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>2:15</span>
                        <span>5:30</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      <Download className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="text" className="mt-6">
                <div className="neu-card p-6">
                  <div 
                    className="prose prose-lg max-w-none dark:prose-invert"
                    dangerouslySetInnerHTML={{ __html: lessonData.content }}
                  />
                </div>
              </TabsContent>

              <TabsContent value="quran" className="mt-6">
                <div className="neu-card p-6 space-y-6">
                  {/* Arabic Text */}
                  <div className="text-center">
                    <p className="font-arabic text-3xl md:text-4xl leading-loose text-foreground" dir="rtl">
                      {lessonData.arabicText}
                    </p>
                  </div>

                  {/* Transliteration */}
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Translittération</p>
                    <p className="text-foreground italic">{lessonData.transliteration}</p>
                  </div>

                  {/* Translation */}
                  <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                    <p className="text-sm text-muted-foreground mb-1">Traduction</p>
                    <p className="text-foreground">{lessonData.translation}</p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-6 border-t border-border">
              {lessonData.previousLesson ? (
                <Link to={`/course/${courseId}/lesson/${lessonData.previousLesson.id}`}>
                  <Button variant="outline" className="gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    <span className="hidden sm:inline">Précédent</span>
                  </Button>
                </Link>
              ) : (
                <div />
              )}

              {lessonData.nextLesson && (
                <Link to={`/course/${courseId}/lesson/${lessonData.nextLesson.id}`}>
                  <Button className="gap-2 neu-button">
                    <span className="hidden sm:inline">Suivant</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </main>

        {/* Sidebar - Lessons List */}
        <aside className="lg:w-80 border-t lg:border-t-0 lg:border-l border-border bg-card">
          {/* Mobile Toggle */}
          <button
            onClick={() => setShowLessons(!showLessons)}
            className="lg:hidden w-full flex items-center justify-between p-4 border-b border-border"
          >
            <span className="font-medium">Contenu du cours</span>
            {showLessons ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>

          <div className={cn("lg:block", showLessons ? "block" : "hidden")}>
            <div className="p-4 border-b border-border">
              <h3 className="font-serif font-bold">{lessonData.moduleTitle}</h3>
              <p className="text-sm text-muted-foreground mt-1">6 leçons • 2h 15min</p>
            </div>

            <ScrollArea className="h-[400px] lg:h-[calc(100vh-200px)]">
              <div className="p-2">
                {[
                  { id: "1", title: "Introduction au module", duration: "10 min", completed: true },
                  { id: "2", title: "Les bases du Tajwid", duration: "20 min", completed: true },
                  { id: "3", title: "Les règles du Noon Sakinah", duration: "25 min", completed: false, current: true },
                  { id: "4", title: "Les règles du Meem Sakinah", duration: "20 min", completed: false },
                  { id: "5", title: "Exercices pratiques", duration: "30 min", completed: false },
                  { id: "6", title: "Évaluation du module", duration: "15 min", completed: false },
                ].map((lesson) => (
                  <Link
                    key={lesson.id}
                    to={`/course/${courseId}/lesson/${lesson.id}`}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg transition-colors",
                      lesson.current
                        ? "bg-primary/10 border border-primary/20"
                        : "hover:bg-muted"
                    )}
                  >
                    <div
                      className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                        lesson.completed
                          ? "bg-green-500 text-white"
                          : lesson.current
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {lesson.completed ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Play className="w-3 h-3 ml-0.5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          "text-sm font-medium truncate",
                          lesson.current && "text-primary"
                        )}
                      >
                        {lesson.title}
                      </p>
                      <p className="text-xs text-muted-foreground">{lesson.duration}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </ScrollArea>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default LessonDetail;

