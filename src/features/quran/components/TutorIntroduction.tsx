/**
 * Tutor Introduction Component
 * Écran d'introduction avec le tuteur virtuel qui salue et guide
 */

import { useState, useEffect, useRef } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { claudeService, type TutorContext } from "@/services/claude.service";
import { elevenLabsService } from "@/services/elevenlabs.service";

interface TutorIntroductionProps {
  context: TutorContext;
  onComplete: () => void;
  className?: string;
}

export const TutorIntroduction = ({
  context,
  onComplete,
  className,
}: TutorIntroductionProps) => {
  const [displayText, setDisplayText] = useState("");
  const [fullMessage, setFullMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const typewriterIndexRef = useRef(0);

  // Générer le message de bienvenue avec Claude
  useEffect(() => {
    const generateWelcomeMessage = async () => {
      try {
        setIsGenerating(true);
        const message = await claudeService.generateTutorMessage({
          ...context,
          lastAction: "viewed",
        });
        setFullMessage(message);
        setIsGenerating(false);
        
        // Commencer l'effet typewriter
        startTypewriter(message);
        
        // Parler le message avec Eleven Labs
        if (elevenLabsService.isConfigured()) {
          await speakMessage(message);
        }
      } catch (error) {
        console.error("Erreur lors de la génération du message:", error);
        // Message de secours
        const fallbackMessage = context.userName
          ? `Bonjour ${context.userName} ! Bienvenue ! Je suis votre tuteur virtuel et je serai votre guide dans votre apprentissage du Coran.`
          : "Bonjour ! Bienvenue ! Je suis votre tuteur virtuel et je serai votre guide dans votre apprentissage du Coran.";
        setFullMessage(fallbackMessage);
        setIsGenerating(false);
        startTypewriter(fallbackMessage);
        if (elevenLabsService.isConfigured()) {
          await speakMessage(fallbackMessage);
        }
      }
    };

    generateWelcomeMessage();
  }, [context]);

  // Effet typewriter - écriture lettre par lettre
  const startTypewriter = (text: string) => {
    typewriterIndexRef.current = 0;
    setDisplayText("");
    
    const typeInterval = setInterval(() => {
      if (typewriterIndexRef.current < text.length) {
        setDisplayText(text.slice(0, typewriterIndexRef.current + 1));
        typewriterIndexRef.current++;
      } else {
        clearInterval(typeInterval);
        setIsComplete(true);
      }
    }, 30); // 30ms par lettre pour un effet fluide
  };

  // Parler le message avec Eleven Labs
  const speakMessage = async (text: string) => {
    if (!elevenLabsService.isConfigured() || !text) return;

    try {
      setIsSpeaking(true);
      
      // Arrêter l'audio précédent
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      const audio = await elevenLabsService.speak(text);
      audioRef.current = audio;

      audio.addEventListener("ended", () => {
        setIsSpeaking(false);
        audioRef.current = null;
      });

      audio.addEventListener("error", () => {
        setIsSpeaking(false);
        audioRef.current = null;
      });

      await audio.play();
    } catch (error) {
      console.error("Erreur lors de la synthèse vocale:", error);
      setIsSpeaking(false);
    }
  };

  const handleContinue = () => {
    // Arrêter l'audio si en cours
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
    onComplete();
  };

  return (
    <div className={cn("fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm", className)}>
      <Card className="w-full max-w-2xl mx-4 shadow-2xl border-2 border-primary/40 bg-gradient-to-br from-primary/10 via-background to-background">
        <CardContent className="p-8">
          <div className="flex flex-col items-center gap-6">
            {/* Avatar du tuteur */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-primary/50 shadow-2xl bg-primary/20 ring-4 ring-primary/20">
                <img
                  src="/avatar-1767892432544-1-removebg-preview.png"
                  alt="Tuteur virtuel"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                  }}
                />
              </div>
              {/* Animation de pulse */}
              <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
              <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse" />
              
              {/* Indicateur de parole */}
              {isSpeaking && (
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-green-500 animate-pulse shadow-lg ring-2 ring-background">
                  <div className="absolute inset-0 rounded-full bg-green-400 animate-ping" />
                </div>
              )}
            </div>

            {/* Message du tuteur */}
            <div className="w-full space-y-4">
              <div className="flex items-center gap-2 justify-center mb-4">
                <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                <h2 className="text-2xl font-bold text-foreground">Votre Tuteur Virtuel</h2>
                <Sparkles className="w-5 h-5 text-primary animate-pulse" />
              </div>

              {isGenerating ? (
                <div className="flex items-center justify-center gap-2 py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  <p className="text-muted-foreground">Le tuteur réfléchit...</p>
                </div>
              ) : (
                <div className="bg-muted/50 rounded-lg p-6 min-h-[120px] flex items-center justify-center">
                  <p className="text-lg leading-relaxed text-foreground text-center">
                    {displayText}
                    {!isComplete && (
                      <span className="inline-block w-2 h-5 bg-primary animate-pulse ml-1" />
                    )}
                  </p>
                </div>
              )}

              {/* Bouton continuer */}
              {isComplete && (
                <div className="flex justify-center pt-4">
                  <Button
                    onClick={handleContinue}
                    size="lg"
                    className="px-8"
                    disabled={isSpeaking}
                  >
                    {isSpeaking ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Le tuteur parle...
                      </>
                    ) : (
                      "Commencer l'apprentissage"
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

