/**
 * Virtual Tutor Component
 * A virtual tutor that guides students through Quran learning
 */

import { CheckCircle2, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TutorAvatar } from "./TutorAvatar";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface VirtualTutorProps {
  currentVerse: number;
  totalVerses: number;
  memorizedCount: number;
  message?: string;
  encouragement?: string;
  className?: string;
  isFirstTime?: boolean;
  isContinuing?: boolean;
}

const welcomeMessages = [
  "Assalamu alaikum ! Bienvenue dans votre parcours d'apprentissage du Coran. Commençons ensemble cette belle aventure !",
  "Salam ! Je suis votre tuteur virtuel. Je vais vous accompagner verset par verset dans votre mémorisation du Coran.",
  "Bienvenue ! Prêt à commencer votre apprentissage ? Je serai là à chaque étape pour vous guider.",
];

const continuingMessages = [
  "Excellent ! Continuons là où nous nous sommes arrêtés. Vous progressez bien !",
  "Bien de vous revoir ! Reprenons votre apprentissage. Vous êtes sur la bonne voie !",
  "Continuons ensemble ! Chaque verset mémorisé vous rapproche de votre objectif.",
];

const encouragementMessages = [
  "Excellent travail ! Continuez ainsi !",
  "Vous progressez bien !",
  "Bravo ! Vous êtes sur la bonne voie !",
  "Masha'Allah ! Votre détermination est admirable !",
  "Continuez, vous y êtes presque !",
];

export const VirtualTutor = ({
  currentVerse,
  totalVerses,
  memorizedCount,
  message,
  encouragement,
  className,
  isFirstTime = false,
  isContinuing = false,
}: VirtualTutorProps) => {
  const progress = totalVerses > 0 ? (memorizedCount / totalVerses) * 100 : 0;
  
  // Determine the message to display
  let displayMessage = message;
  if (!displayMessage) {
    if (isFirstTime && memorizedCount === 0) {
      displayMessage = welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)];
    } else if (isContinuing && memorizedCount > 0) {
      displayMessage = continuingMessages[Math.floor(Math.random() * continuingMessages.length)];
    } else {
      displayMessage = encouragement || encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];
    }
  }

  const [showAvatarBubble, setShowAvatarBubble] = useState(true);

  return (
    <>
      {/* Floating Avatar with Voice */}
      <TutorAvatar
        message={displayMessage}
        showBubble={showAvatarBubble}
        onClose={() => setShowAvatarBubble(false)}
        position="bottom-right"
        autoShow={true}
        autoHideDelay={8000}
        enableVoice={true}
      />

      {/* Tutor Card */}
      <Card className={cn("bg-gradient-to-br from-primary/10 via-primary/5 to-background border-primary/20", className)}>
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary/30 shadow-lg bg-primary/10">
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
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center animate-pulse">
                <TrendingUp className="w-3 h-3 text-primary-foreground" />
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-lg">Votre Tuteur Virtuel</h3>
                <Badge variant="secondary" className="gap-1">
                  <TrendingUp className="w-3 h-3" />
                  En ligne
                </Badge>
              </div>

              <p className="text-muted-foreground leading-relaxed">{displayMessage}</p>

              {/* Progress */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Votre progression</span>
                  <span className="font-medium">
                    {memorizedCount} / {totalVerses} versets
                  </span>
                </div>
                <Progress value={progress} className="h-2" />
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  <span>{Math.round(progress)}% complété</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

