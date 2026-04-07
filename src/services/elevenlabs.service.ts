/**
 * Eleven Labs Text-to-Speech Service
 * Service pour la synthèse vocale avec Eleven Labs API
 * Utilise le SDK officiel @elevenlabs/elevenlabs-js
 */

import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

/** Clés et IDs : définir dans `.env` (ne jamais committer de secrets). */
const ELEVEN_LABS_API_KEY = (import.meta.env.VITE_ELEVEN_LABS_API_KEY as string | undefined) ?? "";
const ELEVEN_LABS_VOICE_ID = (import.meta.env.VITE_ELEVEN_LABS_VOICE_ID as string | undefined) ?? "";

export interface ElevenLabsTTSOptions {
  text: string;
  voiceId?: string;
  modelId?: string;
  outputFormat?: string;
  voice_settings?: {
    stability?: number;
    similarity_boost?: number;
    style?: number;
    use_speaker_boost?: boolean;
  };
}

class ElevenLabsService {
  private client: ElevenLabsClient | null = null;
  private apiKey: string;
  private defaultVoiceId: string;

  constructor() {
    this.apiKey = ELEVEN_LABS_API_KEY;
    this.defaultVoiceId = ELEVEN_LABS_VOICE_ID;
    
    // Initialize client only if API key is available
    // This prevents errors if the SDK is not available
    try {
      if (this.apiKey) {
        this.client = new ElevenLabsClient({
          apiKey: this.apiKey,
        });
      }
    } catch (error) {
      console.warn('Failed to initialize Eleven Labs client:', error);
      this.client = null;
    }
  }

  /**
   * Convertit du texte en audio avec Eleven Labs
   * Optimisé pour la prononciation arabe du Coran
   */
  async textToSpeech(options: ElevenLabsTTSOptions): Promise<Blob> {
    if (!this.client) {
      throw new Error("Clé API Eleven Labs non configurée. Veuillez définir VITE_ELEVEN_LABS_API_KEY dans votre fichier .env");
    }

    const voiceId = options.voiceId || this.defaultVoiceId;

    try {
      // Préparer les paramètres de conversion optimisés pour l'arabe
      const convertOptions: any = {
        text: options.text,
        // Utiliser le modèle multilingue v2 qui a le meilleur support pour l'arabe
        modelId: options.modelId || 'eleven_multilingual_v2',
        // Format audio compatible avec tous les plans (gratuit et payant)
        // mp3_44100_128 est disponible pour tous les plans
        outputFormat: options.outputFormat || 'mp3_44100_128',
      };

      // Paramètres de voix optimisés pour la prononciation arabe
      // Si non fournis, utiliser des valeurs par défaut optimisées pour l'arabe
      const voiceSettings = options.voice_settings || {
        stability: 0.75,        // Stabilité élevée pour une prononciation cohérente
        similarity_boost: 0.85, // Boost de similarité pour respecter la voix originale
        style: 0.3,            // Style modéré pour une lecture claire
        use_speaker_boost: true, // Activer le boost du locuteur pour meilleure clarté
      };

      convertOptions.voiceSettings = voiceSettings;

      const audioStream = await this.client.textToSpeech.convert(voiceId, convertOptions);

      // Convertir le ReadableStream en Blob
      // Le SDK retourne un ReadableStream<Uint8Array>
      const chunks: Uint8Array[] = [];
      const reader = audioStream.getReader();
      
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
          }
        }
      } finally {
        reader.releaseLock();
      }

      // Créer un Blob à partir des chunks
      const blob = new Blob(chunks, { type: 'audio/mpeg' });
      return blob;
    } catch (error: any) {
      console.error("Erreur Eleven Labs:", error);
      
      // Détecter les types d'erreurs spécifiques
      let errorMessage = "Erreur inconnue";
      
      if (error?.message) {
        if (error.message.includes("Failed to fetch") || error.message.includes("ERR_NAME_NOT_RESOLVED")) {
          errorMessage = "Impossible de se connecter à l'API Eleven Labs. Vérifiez votre connexion internet.";
        } else if (error.message.includes("401") || error.message.includes("Unauthorized")) {
          errorMessage = "Clé API Eleven Labs invalide. Vérifiez votre configuration.";
        } else if (error.message.includes("429") || error.message.includes("rate limit")) {
          errorMessage = "Limite de requêtes atteinte. Veuillez réessayer plus tard.";
        } else if (error.message.includes("404")) {
          errorMessage = "Voix ou modèle non trouvé. Vérifiez votre configuration.";
        } else {
          errorMessage = error.message;
        }
      }
      
      throw new Error(`Erreur Eleven Labs: ${errorMessage}`);
    }
  }

  /**
   * Crée un objet Audio à partir du blob audio
   */
  createAudioFromBlob(blob: Blob): HTMLAudioElement {
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    
    // Nettoyer l'URL après la lecture
    audio.addEventListener("ended", () => {
      URL.revokeObjectURL(audioUrl);
    });

    audio.addEventListener("error", (e) => {
      console.error("Erreur de lecture audio:", e);
      URL.revokeObjectURL(audioUrl);
    });

    return audio;
  }

  /**
   * Lit du texte avec synthèse vocale
   * Optimisé pour la lecture du Coran en arabe
   */
  async speak(text: string, options?: Partial<ElevenLabsTTSOptions>): Promise<HTMLAudioElement> {
    // Préparer le texte pour une meilleure prononciation arabe
    let optimizedText = text;
    
    // Améliorer la prononciation en ajoutant des pauses naturelles
    // Remplacer les points par des pauses plus longues pour le Coran
    optimizedText = optimizedText.replace(/\./g, '. ');
    
    // Ajouter des pauses après les signes de ponctuation arabes
    optimizedText = optimizedText.replace(/[،؛]/g, ' ');
    
    // S'assurer que les espaces sont corrects pour la prononciation
    optimizedText = optimizedText.replace(/\s+/g, ' ').trim();

    const blob = await this.textToSpeech({
      text: optimizedText,
      // Paramètres optimisés pour l'arabe par défaut
      modelId: options?.modelId || 'eleven_multilingual_v2',
      voice_settings: options?.voice_settings || {
        stability: 0.75,
        similarity_boost: 0.85,
        style: 0.3,
        use_speaker_boost: true,
      },
      ...options,
    });

    return this.createAudioFromBlob(blob);
  }

  /**
   * Lit spécifiquement un verset du Coran avec prononciation optimisée
   */
  async speakQuranVerse(verseText: string, verseTranslation?: string): Promise<HTMLAudioElement> {
    // Pour le Coran, lire uniquement le texte arabe pour une meilleure prononciation
    // La traduction peut être lue séparément si nécessaire
    let textToSpeak = verseText;
    
    // Nettoyer et optimiser le texte arabe
    // Supprimer les caractères qui peuvent perturber la prononciation
    textToSpeak = textToSpeak.replace(/[^\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\s]/g, '');
    
    // Ajouter des pauses naturelles après chaque mot pour une meilleure clarté
    // (le modèle multilingue gère bien l'arabe, mais des pauses aident)
    
    return this.speak(textToSpeak, {
      modelId: 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.8,        // Très stable pour une lecture religieuse
        similarity_boost: 0.9,  // Haute fidélité à la voix
        style: 0.2,            // Style sobre et clair
        use_speaker_boost: true,
      },
    });
  }

  /**
   * Vérifie si le service est configuré
   */
  isConfigured(): boolean {
    return !!this.apiKey && !!this.client;
  }
}

// Export service instance
export const elevenLabsService = new ElevenLabsService();
