<?php

namespace App\Http\Traits;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

/**
 * ApiResponseTrait — Réponses JSON standardisées pour tous les controllers API.
 *
 * Ce trait centralise le format des réponses HTTP afin de garantir
 * une structure cohérente sur toute l'API :
 *   { "success": bool, "message": string, "data": mixed }
 *
 * Il empêche également l'exposition accidentelle de messages d'exception
 * en production : les erreurs internes sont loggées côté serveur et
 * le client reçoit un message générique.
 */
trait ApiResponseTrait
{
    /**
     * Construire une réponse de succès.
     *
     * @param  mixed       $data    Données à renvoyer au client (Resource, array, null)
     * @param  string      $message Message lisible destiné à l'interface
     * @param  int         $status  Code HTTP (200 par défaut)
     * @return JsonResponse
     */
    protected function success(mixed $data = null, string $message = '', int $status = 200): JsonResponse
    {
        $payload = ['success' => true];

        if ($message !== '') {
            $payload['message'] = $message;
        }
        if ($data !== null) {
            $payload['data'] = $data;
        }

        return response()->json($payload, $status);
    }

    /**
     * Construire une réponse de succès paginée.
     *
     * Algorithme :
     * 1. Extraire les items et les métadonnées de pagination du LengthAwarePaginator
     * 2. Formater dans la structure standard { success, data, meta }
     *
     * @param  \Illuminate\Pagination\LengthAwarePaginator $paginator
     * @param  mixed  $resource  Classe Resource à appliquer (ex: CourseResource::collection)
     * @return JsonResponse
     */
    protected function paginated($paginator, $resource = null): JsonResponse
    {
        $items = $resource
            ? $resource($paginator->items())
            : $paginator->items();

        return response()->json([
            'success' => true,
            'data'    => $items,
            'meta'    => [
                'current_page' => $paginator->currentPage(),
                'last_page'    => $paginator->lastPage(),
                'per_page'     => $paginator->perPage(),
                'total'        => $paginator->total(),
            ],
        ]);
    }

    /**
     * Construire une réponse d'erreur destinée au client.
     *
     * @param  string $message Message affiché à l'utilisateur
     * @param  int    $status  Code HTTP (400, 403, 404, 409, 422…)
     * @return JsonResponse
     */
    protected function error(string $message, int $status = 400): JsonResponse
    {
        return response()->json([
            'success' => false,
            'message' => $message,
        ], $status);
    }

    /**
     * Gérer une exception interne de façon sécurisée.
     *
     * Algorithme :
     * 1. Logger le message complet de l'exception (stack trace inclus) côté serveur
     * 2. Renvoyer un message générique au client pour ne pas exposer d'info sensible
     *
     * @param  \Throwable $exception    L'exception interceptée
     * @param  string     $userMessage  Message affiché au client
     * @param  int        $status       Code HTTP (500 par défaut)
     * @return JsonResponse
     */
    protected function serverError(\Throwable $exception, string $userMessage = 'Une erreur interne est survenue.', int $status = 500): JsonResponse
    {
        Log::error($userMessage, [
            'exception' => $exception->getMessage(),
            'file'      => $exception->getFile(),
            'line'      => $exception->getLine(),
            'trace'     => $exception->getTraceAsString(),
        ]);

        return response()->json([
            'success' => false,
            'message' => $userMessage,
        ], $status);
    }
}
