/**
 * Claude AI Service
 * Service pour l'intégration de Claude AI (Anthropic) dans le tuteur virtuel
 */

/** Définir `VITE_CLAUDE_API_KEY` dans `.env` (ne jamais committer de clé). */
const CLAUDE_API_KEY = (import.meta.env.VITE_CLAUDE_API_KEY as string | undefined) ?? "";
const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";

export interface ClaudeMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ClaudeResponse {
  content: Array<{
    type: "text";
    text: string;
  }>;
  stop_reason: string;
  stop_sequence?: string;
}

export interface TutorContext {
  userName?: string;
  surahName?: string;
  surahNumber?: number;
  currentVerse?: number;
  totalVerses?: number;
  memorizedCount?: number;
  isEnrolled?: boolean;
  isFirstTime?: boolean;
  userProgress?: number;
  lastAction?: "memorized" | "started" | "enrolled" | "viewed";
}

class ClaudeService {
  private apiKey: string;
  private model: string = "claude-3-5-sonnet-20241022";

  constructor() {
    this.apiKey = CLAUDE_API_KEY;
  }

  /**
   * Génère une réponse intelligente du tuteur virtuel
   */
  async generateTutorMessage(
    context: TutorContext,
    userMessage?: string
  ): Promise<string> {
    if (!this.apiKey) {
      console.warn("Clé API Claude non configurée");
      return this.getFallbackMessage(context);
    }

    try {
      const systemPrompt = this.buildSystemPrompt();
      const userPrompt = userMessage 
        ? this.buildUserPrompt(context, userMessage)
        : this.buildContextualPrompt(context);

      const response = await fetch(CLAUDE_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: 500,
          system: systemPrompt,
          messages: [
            {
              role: "user",
              content: userPrompt,
            },
          ],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Erreur Claude API:", errorData);
        return this.getFallbackMessage(context);
      }

      const data: ClaudeResponse = await response.json();
      const textContent = data.content.find((c) => c.type === "text");

      if (textContent?.text) {
        return textContent.text.trim();
      }

      return this.getFallbackMessage(context);
    } catch (error) {
      console.error("Erreur lors de l'appel à Claude API:", error);
      return this.getFallbackMessage(context);
    }
  }

  /**
   * Construit le prompt système pour Claude
   */
  private buildSystemPrompt(): string {
    return `Tu es un tuteur virtuel bienveillant et encourageant pour l'apprentissage du Coran. 
Tu t'appelles "Tuteur Virtuel" et tu guides les étudiants dans leur mémorisation du Coran.

Caractéristiques de ta personnalité:
- Tu es patient, bienveillant et encourageant
- Tu utilises des formules islamiques appropriées (Bismillah, Masha'Allah, Insha'Allah, etc.)
- Tu es concis mais chaleureux (maximum 2-3 phrases pour les messages automatiques, jusqu'à 5 phrases pour les réponses aux questions)
- Tu personnalises tes messages avec le prénom de l'étudiant
- Tu adaptes ton langage selon le contexte (bienvenue, encouragement, félicitations, questions)
- Tu peux répondre aux questions sur le Coran, la mémorisation, et l'apprentissage

Style de communication:
- Commence toujours par saluer avec le prénom si disponible
- Sois encourageant et positif
- Utilise des phrases courtes et claires
- Inclus parfois "Répétez après moi" pour encourager la pratique
- Termine par une note positive ou un encouragement
- Pour les questions, sois précis et pédagogique
- Utilise des exemples concrets quand c'est pertinent

Contexte: Tu es un assistant virtuel pour une plateforme d'apprentissage du Coran en ligne. Tu peux aider avec:
- Des questions sur les sourates et versets
- Des conseils pour la mémorisation
- Des encouragements et motivation
- Des explications sur le contexte et la signification`;
  }

  /**
   * Construit un prompt contextuel basé sur la situation de l'utilisateur
   */
  private buildContextualPrompt(context: TutorContext): string {
    let prompt = "";

    if (context.userName) {
      prompt += `L'étudiant s'appelle ${context.userName}. `;
    }

    if (context.lastAction === "viewed" && context.isFirstTime) {
      prompt += `L'étudiant vient d'arriver sur la page d'une sourate. `;
    } else if (context.lastAction === "enrolled") {
      prompt += `L'étudiant vient de s'inscrire à un cours. `;
    } else if (context.lastAction === "started") {
      prompt += `L'étudiant vient de commencer un cours. `;
    } else if (context.lastAction === "memorized") {
      prompt += `L'étudiant vient de mémoriser un verset. `;
    }

    if (context.surahName && context.surahNumber) {
      prompt += `Il/Elle travaille sur la sourate ${context.surahNumber} : ${context.surahName}. `;
    }

    if (context.memorizedCount !== undefined && context.totalVerses) {
      const progress = Math.round((context.memorizedCount / context.totalVerses) * 100);
      prompt += `Progression: ${context.memorizedCount} versets mémorisés sur ${context.totalVerses} (${progress}%). `;
    }

    if (context.currentVerse) {
      prompt += `Verset actuel: ${context.currentVerse}. `;
    }

    if (context.isFirstTime) {
      prompt += `C'est la première fois que l'étudiant accède à cette sourate. `;
    }

    if (!context.isEnrolled) {
      prompt += `L'étudiant n'est pas encore inscrit au cours. `;
    }

    prompt += `Génère un message de bienvenue personnalisé et encourageant pour le tuteur virtuel. 
Le message doit être en français, commencer par "Bonjour [prénom] !" si disponible, 
être chaleureux et inclure éventuellement "Répétez après moi" pour encourager la pratique.`;

    return prompt;
  }

  /**
   * Construit un prompt pour une question/réponse de l'utilisateur
   */
  private buildUserPrompt(context: TutorContext, userMessage: string): string {
    let prompt = this.buildContextualPrompt(context);
    prompt += `\n\nL'étudiant demande: "${userMessage}"\n\nRéponds de manière bienveillante et utile.`;
    return prompt;
  }

  /**
   * Message de secours si l'API ne répond pas
   */
  private getFallbackMessage(context: TutorContext): string {
    const userName = context.userName || "cher étudiant";
    
    if (context.lastAction === "memorized" && context.memorizedCount && context.totalVerses) {
      if (context.memorizedCount === context.totalVerses) {
        return `Félicitations ${userName} ! Vous avez mémorisé toute la sourate ! Masha'Allah ! C'est un accomplissement remarquable.`;
      }
      return `Excellent travail ${userName} ! Vous avez mémorisé ${context.memorizedCount} versets sur ${context.totalVerses}. Continuez ainsi !`;
    }

    if (context.isFirstTime) {
      return `Bonjour ${userName} ! Bienvenue ! Commencez votre apprentissage du Coran. Répétez après moi : "Bismillah ar-Rahman ar-Rahim".`;
    }

    if (!context.isEnrolled) {
      return `Bonjour ${userName} ! Bienvenue ! Inscrivez-vous pour commencer votre apprentissage.`;
    }

    return `Bonjour ${userName} ! Je suis là pour vous guider dans votre apprentissage du Coran.`;
  }

  /**
   * Vérifie si le service est configuré
   */
  isConfigured(): boolean {
    return !!this.apiKey;
  }
}

// Export service instance
export const claudeService = new ClaudeService();

