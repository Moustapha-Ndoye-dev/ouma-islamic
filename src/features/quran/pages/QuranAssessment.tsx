/**
 * Quran Assessment Page
 * Formulaire d'évaluation pour déterminer le niveau initial de l'utilisateur
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { quranService } from "@/services/quran.service";
import { isAuthenticated } from "@/hooks/useCurrentUser";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { useToast } from "@/hooks/use-toast";
import { ROUTES } from "@/config/routes";

interface Question {
  id: number;
  question: string;
  options: { value: string; label: string; points: number }[];
}

const questions: Question[] = [
  {
    id: 1,
    question: "Avez-vous déjà mémorisé le Coran en entier ?",
    options: [
      { value: "yes", label: "Oui, j'ai mémorisé tout le Coran", points: 114 },
      { value: "partial", label: "Partiellement (plusieurs sourates)", points: 50 },
      { value: "few", label: "Quelques sourates seulement", points: 10 },
      { value: "no", label: "Non, je commence", points: 0 },
    ],
  },
  {
    id: 2,
    question: "Quelle est la dernière sourate que vous avez mémorisée ?",
    options: [
      { value: "114", label: "An-Nas (114)", points: 114 },
      { value: "100-113", label: "Entre Al-Adiyat (100) et Al-Falaq (113)", points: 100 },
      { value: "78-99", label: "Entre An-Naba (78) et Az-Zalzalah (99)", points: 78 },
      { value: "67-77", label: "Entre Al-Mulk (67) et Al-Mursalat (77)", points: 67 },
      { value: "50-66", label: "Entre Qaf (50) et At-Tahrim (66)", points: 50 },
      { value: "30-49", label: "Entre Ar-Rum (30) et Al-Hujurat (49)", points: 30 },
      { value: "1-29", label: "Entre Al-Fatihah (1) et Al-Ankabut (29)", points: 15 },
      { value: "none", label: "Aucune sourate mémorisée", points: 0 },
    ],
  },
  {
    id: 3,
    question: "Combien de Juz avez-vous mémorisé ?",
    options: [
      { value: "30", label: "30 Juz (tout le Coran)", points: 114 },
      { value: "20-29", label: "20-29 Juz", points: 90 },
      { value: "10-19", label: "10-19 Juz", points: 60 },
      { value: "5-9", label: "5-9 Juz", points: 40 },
      { value: "1-4", label: "1-4 Juz", points: 20 },
      { value: "juz30", label: "Seulement Juz 30 (Amma)", points: 37 },
      { value: "none", label: "Aucun Juz", points: 0 },
    ],
  },
  {
    id: 4,
    question: "Quelle est votre capacité de récitation ?",
    options: [
      { value: "excellent", label: "Excellente (récitation fluide avec Tajwid)", points: 30 },
      { value: "good", label: "Bonne (récitation correcte)", points: 20 },
      { value: "average", label: "Moyenne (quelques erreurs)", points: 10 },
      { value: "beginner", label: "Débutant (apprentissage de base)", points: 0 },
    ],
  },
  {
    id: 5,
    question: "À quelle fréquence pratiquez-vous la mémorisation ?",
    options: [
      { value: "daily", label: "Quotidiennement", points: 20 },
      { value: "weekly", label: "Plusieurs fois par semaine", points: 15 },
      { value: "sometimes", label: "Parfois", points: 8 },
      { value: "rarely", label: "Rarement", points: 3 },
      { value: "never", label: "Jamais", points: 0 },
    ],
  },
];

const QuranAssessment = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate(ROUTES.LOGIN, { replace: true });
      return;
    }
    if (quranService.hasCompletedAssessment()) {
      navigate(ROUTES.COURSES, { replace: true });
    }
  }, [navigate]);

  const currentQ = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleAnswer = (value: string) => {
    setAnswers({ ...answers, [currentQ.id]: value });
  };

  const handleNext = () => {
    if (!answers[currentQ.id]) {
      toast({
        title: "Réponse requise",
        description: "Veuillez sélectionner une réponse avant de continuer.",
        variant: "destructive",
      });
      return;
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      handleSubmit();
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const renderNextButtonContent = () => {
    if (isSubmitting) {
      return (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Traitement...
        </>
      );
    }
    if (currentQuestion === questions.length - 1) {
      return (
        <>
          Terminer
          <CheckCircle2 className="w-4 h-4" />
        </>
      );
    }
    return (
      <>
        Suivant
        <ArrowRight className="w-4 h-4" />
      </>
    );
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);

    let lastMemorizedSurah = 114;

    const q1Answer = answers[1];
    if (q1Answer === "yes") {
      lastMemorizedSurah = 1;
    }

    // Question 2: Dernière sourate mémorisée (la plus importante)
    const q2Answer = answers[2];
    if (q2Answer && q2Answer !== "none") {
      if (q2Answer === "114") {
        lastMemorizedSurah = 1;
      } else if (q2Answer.includes("-")) {
        const [start] = q2Answer.split("-").map(Number);
        lastMemorizedSurah = start;
      } else {
        lastMemorizedSurah = Number(q2Answer);
      }
    }

    // Question 3: Juz mémorisés
    const q3Answer = answers[3];
    if (q3Answer === "30") {
      lastMemorizedSurah = 1;
    } else if (q3Answer === "juz30") {
      lastMemorizedSurah = 78; // Commence après Juz 30
    } else if (q3Answer?.includes("-")) {
      const [start] = q3Answer.split("-").map(Number);
      // Estimer la sourate basée sur les Juz
      lastMemorizedSurah = Math.max(1, 114 - (start * 3));
    }

    quranService.saveAssessment({
      lastMemorizedSurah,
      assessmentDate: new Date().toISOString(),
      answers,
    });

    toast({
      title: "Évaluation terminée",
      description: `Votre niveau a été évalué. Vous commencerez à partir de la sourate ${lastMemorizedSurah}.`,
    });

    // Rediriger vers les cours
    setTimeout(() => {
      navigate(ROUTES.COURSES);
    }, 1500);
  };

  const handleSkip = () => {
    quranService.saveAssessment({
      lastMemorizedSurah: 114,
      assessmentDate: new Date().toISOString(),
      skipped: true,
    });
    navigate(ROUTES.COURSES);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-6 lg:px-8 max-w-3xl">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Évaluation de votre niveau</CardTitle>
                  <CardDescription>
                    Répondez à ces questions pour personnaliser votre parcours d'apprentissage
                  </CardDescription>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span>Question {currentQuestion + 1} sur {questions.length}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">{currentQ.question}</h3>
                <RadioGroup
                  value={answers[currentQ.id] || ""}
                  onValueChange={handleAnswer}
                  className="space-y-3"
                >
                  {currentQ.options.map((option) => (
                    <label
                      key={option.value}
                      htmlFor={option.value}
                      className="flex items-center space-x-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <RadioGroupItem value={option.value} id={option.value} />
                      <span className="flex-1 font-normal">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </RadioGroup>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <Button variant="ghost" onClick={handleSkip}>
                  Passer l'évaluation
                </Button>
                <div className="flex gap-3">
                  {currentQuestion > 0 && (
                    <Button variant="outline" onClick={handlePrevious}>
                      Précédent
                    </Button>
                  )}
                  <Button
                    onClick={handleNext}
                    disabled={isSubmitting}
                    className="gap-2"
                  >
                    {renderNextButtonContent()}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default QuranAssessment;

