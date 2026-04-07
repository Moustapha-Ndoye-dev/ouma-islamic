<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\QuranVerseResource;
use App\Http\Resources\SurahResource;
use App\Http\Traits\ApiResponseTrait;
use App\Models\QuranVerse;
use App\Models\Surah;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * QuranController - Consultation publique des sourates et versets du Coran.
 *
 * Toutes les routes sont publiques (pas d'authentification requise).
 */
class QuranController extends Controller
{
    use ApiResponseTrait;

    private const MSG_SURAH_NOT_FOUND = 'Sourate non trouvee.';

    /**
     * Lister les sourates avec filtres optionnels.
     *
     * @param  Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = Surah::query();

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('transliteration', 'like', "%{$search}%")
                  ->orWhere('translation', 'like', "%{$search}%");
            });
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        $surahs = $query
            ->orderBy($request->get('sort_by', 'number'), $request->get('sort_order', 'desc'))
            ->get();

        return $this->success(SurahResource::collection($surahs));
    }

    /**
     * Afficher une sourate avec ses versets.
     *
     * @param  int|string $id  ID ou numero de sourate (1-114)
     * @return JsonResponse
     */
    public function show(int|string $id): JsonResponse
    {
        $surah = $this->findSurah($id);

        if (!$surah) {
            return $this->error(self::MSG_SURAH_NOT_FOUND, 404);
        }

        $surah->load('verses');

        return $this->success(new SurahResource($surah));
    }

    /**
     * Retourner tous les versets d'une sourate.
     *
     * @param  int|string $surahId
     * @return JsonResponse
     */
    public function verses(int|string $surahId): JsonResponse
    {
        $surah = $this->findSurah($surahId);

        if (!$surah) {
            return $this->error(self::MSG_SURAH_NOT_FOUND, 404);
        }

        return $this->success(QuranVerseResource::collection($surah->verses));
    }

    /**
     * Retourner un verset precis d'une sourate.
     *
     * @param  int|string $surahId
     * @param  int        $verseNumber
     * @return JsonResponse
     */
    public function verse(int|string $surahId, int $verseNumber): JsonResponse
    {
        $surah = $this->findSurah($surahId);

        if (!$surah) {
            return $this->error(self::MSG_SURAH_NOT_FOUND, 404);
        }

        $verse = QuranVerse::where('surah_id', $surah->id)
            ->where('verse_number', $verseNumber)
            ->first();

        if (!$verse) {
            return $this->error('Verset non trouve.', 404);
        }

        return $this->success(new QuranVerseResource($verse));
    }

    /**
     * Resoudre une sourate par ID ou numero.
     *
     * @param  int|string $id
     * @return Surah|null
     */
    private function findSurah(int|string $id): ?Surah
    {
        if (is_numeric($id)) {
            return Surah::where('number', $id)->orWhere('id', $id)->first();
        }

        return Surah::find($id);
    }
}
