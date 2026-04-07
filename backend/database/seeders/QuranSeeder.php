<?php

namespace Database\Seeders;

use App\Models\Surah;
use App\Models\QuranVerse;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\DB;

class QuranSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->command->info('Importation des données du Coran...');

        // Chemin vers le fichier JSON
        $jsonPath = base_path('../quran.json');

        if (!File::exists($jsonPath)) {
            $this->command->error('Fichier quran.json introuvable à: ' . $jsonPath);
            return;
        }

        $jsonContent = File::get($jsonPath);
        $surahs = json_decode($jsonContent, true);

        if (!$surahs || !is_array($surahs)) {
            $this->command->error('Erreur lors du décodage du JSON');
            return;
        }

        $this->command->info('Nombre de sourates trouvées: ' . count($surahs));

        // Désactiver les vérifications de clés étrangères temporairement pour améliorer les performances
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        
        // Vider les tables existantes
        QuranVerse::truncate();
        Surah::truncate();

        $bar = $this->command->getOutput()->createProgressBar(count($surahs));
        $bar->start();

        foreach ($surahs as $surahData) {
            // Créer la sourate
            $surah = Surah::create([
                'number' => $surahData['id'],
                'name' => $surahData['name'],
                'transliteration' => $surahData['transliteration'],
                'translation' => $surahData['translation'],
                'type' => $surahData['type'],
                'total_verses' => $surahData['total_verses'],
            ]);

            // Créer les versets
            if (isset($surahData['verses']) && is_array($surahData['verses'])) {
                $verses = [];
                foreach ($surahData['verses'] as $verseData) {
                    $verses[] = [
                        'surah_id' => $surah->id,
                        'verse_number' => $verseData['id'],
                        'text' => $verseData['text'],
                        'translation' => $verseData['translation'],
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
                
                // Insertion en masse pour améliorer les performances
                if (!empty($verses)) {
                    // Diviser en chunks de 500 pour éviter les problèmes de mémoire
                    foreach (array_chunk($verses, 500) as $chunk) {
                        QuranVerse::insert($chunk);
                    }
                }
            }

            $bar->advance();
        }

        $bar->finish();
        $this->command->newLine();

        // Réactiver les vérifications de clés étrangères
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $this->command->info('Importation terminée avec succès!');
        $this->command->info('Sourates: ' . Surah::count());
        $this->command->info('Versets: ' . QuranVerse::count());
    }
}
