<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Category\StoreCategoryRequest;
use App\Http\Requests\Category\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Http\Traits\ApiResponseTrait;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * CategoryController — CRUD des catégories de cours.
 *
 * Responsabilités :
 * - Lecture publique de la liste et du détail des catégories
 * - Création / modification / suppression réservées aux administrateurs
 *
 * Règles d'accès : vérifiées via CategoryPolicy.
 */
class CategoryController extends Controller
{
    use ApiResponseTrait;

    /**
     * Lister les catégories avec filtre optionnel sur le statut actif.
     *
     * Algorithme :
     * 1. Construire la requête de base sur la table categories
     * 2. Si le paramètre ?active=true|false est présent, filtrer par is_active
     * 3. Trier par le champ « order » (ordre d'affichage défini par l'admin)
     * 4. Retourner la collection complète (peu de catégories → pas de pagination)
     *
     * @param  Request $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        $query = Category::query();

        if ($request->has('active')) {
            $query->where('is_active', $request->boolean('active'));
        }

        $query->orderBy('order');

        return $this->success(CategoryResource::collection($query->get()));
    }


    /**
     * Afficher une catégorie avec ses cours associés.
     *
     * @param  Category $category  Résolu automatiquement par route model binding
     * @return JsonResponse
     */
    public function show(Category $category): JsonResponse
    {
        $category->load('courses');

        return $this->success(new CategoryResource($category));
    }


}
