import { useState, useRef, useEffect } from "react";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  SkipBack, 
  SkipForward,
  Repeat,
  BookOpen,
  Mic
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Verse {
  id: string;
  arabic: string;
  translation: string;
  audioUrl?: string;
}

interface AudioRecitationPlayerProps {
  lessonTitle: string;
  verses?: Verse[];
  reciterName?: string;
  className?: string;
}

// Demo verses for Al-Fatiha
const demoVerses: Verse[] = [
  {
    id: "1",
    arabic: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
    translation: "Au nom d'Allah, le Tout Miséricordieux, le Très Miséricordieux",
  },
  {
    id: "2",
    arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
    translation: "Louange à Allah, Seigneur de l'univers",
  },
  {
    id: "3",
    arabic: "الرَّحْمَٰنِ الرَّحِيمِ",
    translation: "Le Tout Miséricordieux, le Très Miséricordieux",
  },
  {
    id: "4",
    arabic: "مَالِكِ يَوْمِ الدِّينِ",
    translation: "Maître du Jour de la rétribution",
  },
  {
    id: "5",
    arabic: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
    translation: "C'est Toi [Seul] que nous adorons, et c'est Toi [Seul] dont nous implorons secours",
  },
  {
    id: "6",
    arabic: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",
    translation: "Guide-nous dans le droit chemin",
  },
  {
    id: "7",
    arabic: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ",
    translation: "Le chemin de ceux que Tu as comblés de faveurs, non pas de ceux qui ont encouru Ta colère, ni des égarés",
  },
];

const AudioRecitationPlayer = ({ 
  lessonTitle, 
  verses = demoVerses,
  reciterName = "Sheikh Mishary Rashid Alafasy",
  className 
}: AudioRecitationPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isLooping, setIsLooping] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showTranslation, setShowTranslation] = useState(true);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);

  const currentVerse = verses[currentVerseIndex];

  // Simulate audio playback progress
  useEffect(() => {
    if (isPlaying) {
      progressInterval.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            // Move to next verse or loop
            if (currentVerseIndex < verses.length - 1) {
              setCurrentVerseIndex((i) => i + 1);
              return 0;
            } else if (isLooping) {
              setCurrentVerseIndex(0);
              return 0;
            } else {
              setIsPlaying(false);
              return 100;
            }
          }
          return prev + (2 * playbackSpeed);
        });
      }, 100);
    } else {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    }

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [isPlaying, currentVerseIndex, verses.length, isLooping, playbackSpeed]);

  const handlePrevVerse = () => {
    if (currentVerseIndex > 0) {
      setCurrentVerseIndex((i) => i - 1);
      setProgress(0);
    }
  };

  const handleNextVerse = () => {
    if (currentVerseIndex < verses.length - 1) {
      setCurrentVerseIndex((i) => i + 1);
      setProgress(0);
    }
  };

  const handleRestart = () => {
    setCurrentVerseIndex(0);
    setProgress(0);
    setIsPlaying(false);
  };

  const formatTime = (progressPercent: number, totalSeconds: number = 8) => {
    const currentSeconds = Math.floor((progressPercent / 100) * totalSeconds);
    const mins = Math.floor(currentSeconds / 60);
    const secs = currentSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const speeds = [0.5, 0.75, 1, 1.25, 1.5];

  return (
    <div className={cn("bg-card border border-border rounded-xl overflow-hidden", className)}>
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-border bg-gradient-to-r from-primary/5 to-gold/5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-sm sm:text-base">{lessonTitle}</h3>
              <p className="text-xs text-muted-foreground">Récitation audio</p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            <Mic className="w-3 h-3 mr-1" />
            {reciterName}
          </Badge>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Verset {currentVerseIndex + 1} sur {verses.length}</span>
          <span>•</span>
          <span>Mode démo</span>
        </div>
      </div>

      {/* Verse Display */}
      <div className="p-4 sm:p-8 text-center space-y-4">
        {/* Arabic Text */}
        <div className="py-4 sm:py-6">
          <p 
            className="font-arabic text-2xl sm:text-3xl md:text-4xl text-primary leading-loose" 
            dir="rtl"
          >
            {currentVerse.arabic}
          </p>
        </div>

        {/* Translation */}
        {showTranslation && (
          <div className="py-2">
            <p className="text-sm sm:text-base text-muted-foreground italic">
              "{currentVerse.translation}"
            </p>
          </div>
        )}

        {/* Verse Navigation Dots */}
        <div className="flex items-center justify-center gap-1.5 py-2">
          {verses.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentVerseIndex(index);
                setProgress(0);
              }}
              className={cn(
                "w-2 h-2 rounded-full transition-all",
                index === currentVerseIndex 
                  ? "bg-primary w-4" 
                  : index < currentVerseIndex 
                    ? "bg-primary/50" 
                    : "bg-muted-foreground/30"
              )}
            />
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-4 sm:px-6">
        <Slider
          value={[progress]}
          max={100}
          step={1}
          onValueChange={(value) => setProgress(value[0])}
          className="cursor-pointer"
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>{formatTime(progress)}</span>
          <span>0:08</span>
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 sm:p-6 space-y-4">
        {/* Main Controls */}
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRestart}
            className="text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePrevVerse}
            disabled={currentVerseIndex === 0}
            className="text-muted-foreground hover:text-foreground disabled:opacity-30"
          >
            <SkipBack className="w-5 h-5 sm:w-6 sm:h-6" />
          </Button>

          <Button
            size="icon"
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full neu-button"
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 sm:w-6 sm:h-6" />
            ) : (
              <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleNextVerse}
            disabled={currentVerseIndex === verses.length - 1}
            className="text-muted-foreground hover:text-foreground disabled:opacity-30"
          >
            <SkipForward className="w-5 h-5 sm:w-6 sm:h-6" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsLooping(!isLooping)}
            className={cn(
              "text-muted-foreground hover:text-foreground",
              isLooping && "text-primary"
            )}
          >
            <Repeat className="w-4 h-4 sm:w-5 sm:h-5" />
          </Button>
        </div>

        {/* Secondary Controls */}
        <div className="flex items-center justify-between">
          {/* Volume */}
          <div className="flex items-center gap-2 flex-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMuted(!isMuted)}
              className="text-muted-foreground hover:text-foreground h-8 w-8"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </Button>
            <Slider
              value={[isMuted ? 0 : volume]}
              max={100}
              step={1}
              onValueChange={(value) => {
                setVolume(value[0]);
                if (value[0] > 0) setIsMuted(false);
              }}
              className="w-20 sm:w-24"
            />
          </div>

          {/* Speed */}
          <div className="flex items-center gap-1">
            {speeds.map((speed) => (
              <button
                key={speed}
                onClick={() => setPlaybackSpeed(speed)}
                className={cn(
                  "px-2 py-1 text-xs rounded-md transition-colors",
                  playbackSpeed === speed
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted"
                )}
              >
                {speed}x
              </button>
            ))}
          </div>

          {/* Translation Toggle */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowTranslation(!showTranslation)}
            className={cn(
              "text-xs hidden sm:flex",
              showTranslation && "text-primary"
            )}
          >
            <BookOpen className="w-3 h-3 mr-1" />
            Trad.
          </Button>
        </div>
      </div>

      {/* Demo Notice */}
      <div className="px-4 sm:px-6 pb-4 sm:pb-6">
        <div className="p-3 rounded-lg bg-gold/10 border border-gold/20">
          <p className="text-xs text-gold-foreground dark:text-gold text-center">
            <strong>Mode démo :</strong> Connectez un backend pour ajouter de vrais fichiers audio ou utiliser la synthèse vocale.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AudioRecitationPlayer;
