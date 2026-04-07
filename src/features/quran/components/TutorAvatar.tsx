/**
 * Tutor Avatar Component
 * Avatar du tuteur virtuel avec bulles de dialogue et synthèse vocale
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X, Sparkles, Volume2, VolumeX, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { elevenLabsService } from "@/services/elevenlabs.service";
import { claudeService, type TutorContext } from "@/services/claude.service";

interface TutorAvatarProps {
  message?: string;
  showBubble?: boolean;
  onClose?: () => void;
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  className?: string;
  autoShow?: boolean;
  autoHideDelay?: number;
  enableVoice?: boolean;
  context?: TutorContext;
  useAI?: boolean;
  currentVerseText?: string;
  currentVerseTranslation?: string;
  onReadVerse?: () => void;
}

export const TutorAvatar = ({
  message,
  showBubble: controlledShowBubble,
  onClose,
  position = "bottom-right",
  className,
  autoShow = false,
  autoHideDelay = 5000,
  enableVoice = true,
  context,
  useAI = true,
  currentVerseText,
  currentVerseTranslation,
  onReadVerse,
}: TutorAvatarProps) => {
  const [internalShowBubble, setInternalShowBubble] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingVoice, setIsLoadingVoice] = useState(false);
  const [isGeneratingMessage, setIsGeneratingMessage] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Use controlled or internal state
  const showBubble = controlledShowBubble !== undefined ? controlledShowBubble : internalShowBubble;
  
  // Use AI-generated message if available, otherwise use provided message
  const displayMessage = aiMessage || message;

  // Fonction pour parler le message - useCallback pour éviter les re-renders
  const speakMessage = useCallback(async (text: string) => {
    if (!enableVoice || !elevenLabsService.isConfigured() || !text) {
      return;
    }

    try {
      setIsLoadingVoice(true);
      setIsSpeaking(true);

      // Arrêter l'audio précédent s'il existe
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      const audio = await elevenLabsService.speak(text);
      audioRef.current = audio;

      audio.addEventListener("ended", () => {
        setIsSpeaking(false);
        setIsLoadingVoice(false);
        audioRef.current = null;
      });

      audio.addEventListener("error", () => {
        setIsSpeaking(false);
        setIsLoadingVoice(false);
        audioRef.current = null;
      });

      await audio.play();
    } catch (error) {
      console.error("Erreur lors de la synthèse vocale:", error);
      setIsSpeaking(false);
      setIsLoadingVoice(false);
    }
  }, [enableVoice]);

  // Arrêter la lecture
  const stopSpeaking = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsSpeaking(false);
    setIsLoadingVoice(false);
  };

  useEffect(() => {
    if (autoShow && message) {
      setInternalShowBubble(true);
      
      // Parler automatiquement le message si activé (avec un petit délai pour l'animation)
      if (enableVoice && message) {
        // Petit délai pour que la bulle s'affiche d'abord, puis jouer l'audio automatiquement
        const speakTimer = setTimeout(() => {
          speakMessage(message);
        }, 800); // Délai pour que la bulle soit bien visible avant de parler
        
        // Gérer l'auto-hide après le délai
        let hideTimer: NodeJS.Timeout | null = null;
        if (autoHideDelay > 0) {
          hideTimer = setTimeout(() => {
            setInternalShowBubble(false);
            stopSpeaking();
          }, autoHideDelay);
        }
        
        return () => {
          clearTimeout(speakTimer);
          if (hideTimer) clearTimeout(hideTimer);
          stopSpeaking();
        };
      } else {
        // Si la voix n'est pas activée, juste gérer l'auto-hide
        if (autoHideDelay > 0) {
          const timer = setTimeout(() => {
            setInternalShowBubble(false);
          }, autoHideDelay);
          return () => {
            clearTimeout(timer);
          };
        }
      }
    }

    return () => {
      stopSpeaking();
    };
  }, [autoShow, message, autoHideDelay, enableVoice, speakMessage]);

  const handleClose = () => {
    setInternalShowBubble(false);
    onClose?.();
  };

  const positionClasses = {
    "top-left": "top-4 left-4",
    "top-right": "top-4 right-4",
    "bottom-left": "bottom-4 left-4",
    "bottom-right": "bottom-4 right-4",
  };

  return (
    <div className={cn("fixed z-50 pointer-events-none", positionClasses[position], className)}>
      {/* Avatar */}
      <div className="relative">
        {/* Speech Bubble - Enhanced visibility */}
        {showBubble && displayMessage && (
          <Card className="mb-2 max-w-sm shadow-2xl border-2 border-primary/40 bg-gradient-to-br from-primary/20 via-primary/10 to-background pointer-events-auto animate-in fade-in slide-in-from-bottom-2 backdrop-blur-sm">
            <CardContent className="p-5 relative">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 h-7 w-7 hover:bg-primary/20"
                onClick={handleClose}
              >
                <X className="h-4 w-4" />
              </Button>
              <div className="flex items-start gap-3 pr-8">
                <div className="flex-shrink-0 mt-0.5">
                  <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                </div>
                <div className="flex-1">
                  <p className="text-sm leading-relaxed text-foreground font-medium">{message}</p>
                  {enableVoice && elevenLabsService.isConfigured() && displayMessage && !isGeneratingMessage && (
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-primary/20">
                      {isLoadingVoice ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-3 text-xs"
                          disabled
                        >
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          Génération...
                        </Button>
                      ) : isSpeaking ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-3 text-xs hover:bg-primary/20"
                          onClick={stopSpeaking}
                        >
                          <VolumeX className="w-4 h-4 mr-2" />
                          Arrêter
                        </Button>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-3 text-xs hover:bg-primary/20"
                          onClick={() => speakMessage(displayMessage || "")}
                        >
                          <Volume2 className="w-4 h-4 mr-2" />
                          Écouter
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
              {/* Speech bubble tail - Enhanced */}
              <div
                className={cn(
                  "absolute w-0 h-0 border-l-[12px] border-r-[12px] border-t-[12px] border-transparent",
                  position === "bottom-right" || position === "bottom-left"
                    ? "bottom-0 translate-y-full border-t-primary/20"
                    : "top-0 -translate-y-full border-b-primary/20",
                  position === "bottom-right" || position === "top-right"
                    ? "right-10"
                    : "left-10"
                )}
              />
            </CardContent>
          </Card>
        )}

        {/* Avatar Image - Enhanced visibility and interactivity */}
        <div className="relative pointer-events-auto">
          <div className="relative">
            <div 
              className="relative w-20 h-20 rounded-full overflow-hidden border-3 border-primary/50 shadow-2xl bg-primary/20 hover:scale-110 transition-all duration-300 cursor-pointer ring-4 ring-primary/20"
              onClick={() => {
                if (!showBubble && displayMessage) {
                  setInternalShowBubble(true);
                  if (enableVoice && displayMessage) {
                    speakMessage(displayMessage);
                  }
                }
              }}
            >
            <img
              src="/avatar-1767892432544-1-removebg-preview.png"
              alt="Tuteur virtuel"
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback si l'image ne charge pas
                const target = e.target as HTMLImageElement;
                target.style.display = "none";
              }}
            />
            {/* Pulse animation - Enhanced */}
            <div className="absolute inset-0 rounded-full bg-primary/30 animate-ping" />
            <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse" />
          </div>
          
          {/* Notification badge - Enhanced */}
          {displayMessage && !showBubble && (
            <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-primary flex items-center justify-center animate-bounce shadow-lg ring-2 ring-background">
              <MessageCircle className="w-4 h-4 text-primary-foreground" />
            </div>
          )}
          
          {/* Speaking indicator */}
          {isSpeaking && (
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-green-500 animate-pulse shadow-lg ring-2 ring-background">
              <div className="absolute inset-0 rounded-full bg-green-400 animate-ping" />
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
};

