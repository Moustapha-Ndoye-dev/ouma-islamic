<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * FileUploadService - Logique metier de l'upload et la suppression de fichiers.
 *
 * Ce service isole les operations sur le systeme de fichiers
 * pour les rendre testables et reutilisables.
 *
 * Responsabilites :
 * - Stocker un fichier uploade avec un nom unique
 * - Generer des noms de fichiers securises
 * - Supprimer un fichier avec protection path traversal
 * - Valider qu'un chemin est dans une zone autorisee
 */
class FileUploadService
{
    /** Dossiers autorises pour la suppression de fichiers. */
    private const SAFE_FOLDERS = ['images', 'videos', 'audio'];

    /**
     * Stocker un fichier uploade sur le disque public.
     *
     * Algorithme :
     * 1. Generer un nom de fichier unique : slug(nom)_timestamp_8charsAleatoires.ext
     * 2. Stocker le fichier dans le dossier specifie sur le disque 'public'
     * 3. Recuperer l'URL publique via Storage::url()
     * 4. Retourner les metadonnees du fichier
     *
     * @param  UploadedFile $file    Fichier recu
     * @param  string       $folder  Dossier de destination (images, videos, audio)
     * @return array{url: string, path: string, filename: string, size: int, mime_type: string}
     */
    public function store(UploadedFile $file, string $folder): array
    {
        $filename = $this->generateFilename($file);
        $path     = $file->storeAs($folder, $filename, 'public');
        $url      = Storage::url($path);

        return [
            'url'       => $url,
            'path'      => $path,
            'filename'  => $filename,
            'size'      => $file->getSize(),
            'mime_type' => $file->getMimeType(),
        ];
    }

    /**
     * Supprimer un fichier du disque public avec protection path traversal.
     *
     * Algorithme de securite :
     * 1. Verifier que le chemin ne contient PAS la sequence '..'
     *    (protection contre la traversee de repertoire)
     * 2. Extraire le premier segment du chemin (dossier racine)
     * 3. Verifier que ce dossier est dans SAFE_FOLDERS
     * 4. Verifier que le fichier existe
     * 5. Supprimer le fichier
     *
     * @param  string $filePath  Chemin relatif du fichier
     * @return array{deleted: bool, error: string|null, status: int}
     */
    public function delete(string $filePath): array
    {
        $error = $this->validateDeletion($filePath);
        if ($error) {
            return $error;
        }

        Storage::disk('public')->delete($filePath);

        return ['deleted' => true, 'error' => null, 'status' => 200];
    }

    /**
     * Valider qu'un fichier peut etre supprime en toute securite.
     * Retourne un tableau d'erreur ou null si la validation passe.
     */
    private function validateDeletion(string $filePath): ?array
    {
        $firstSegment = explode('/', $filePath)[0];
        $isPathSafe = !str_contains($filePath, '..') && in_array($firstSegment, self::SAFE_FOLDERS, true);

        if (!$isPathSafe) {
            return ['deleted' => false, 'error' => 'Chemin de fichier invalide ou non autorise.', 'status' => 403];
        }

        if (!Storage::disk('public')->exists($filePath)) {
            return ['deleted' => false, 'error' => 'Fichier non trouve.', 'status' => 404];
        }

        return null;
    }

    /**
     * Generer un nom de fichier unique et sur.
     *
     * Formule : slugify(nom_original)_timestamp_8charsAleatoires.extension
     * Exemple : mon-avatar_1709611234_xK9p2mQw.jpg
     *
     * @param  UploadedFile $file
     * @return string
     */
    private function generateFilename(UploadedFile $file): string
    {
        $extension     = $file->getClientOriginalExtension();
        $originalName  = pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME);
        $sanitizedName = Str::slug($originalName);
        $timestamp     = now()->timestamp;
        $randomSuffix  = Str::random(8);

        return "{$sanitizedName}_{$timestamp}_{$randomSuffix}.{$extension}";
    }
}
