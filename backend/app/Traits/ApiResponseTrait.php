<?php

namespace App\Traits;

trait ApiResponseTrait
{
    /**
     * Return a standardized JSON success response.
     */
    protected function successResponse(
        string $message,
        array $data = [],
        int $status = 200
    ) {
        return response()->json(
            array_merge([
                'message' => $message,
            ], $data),
            $status
        );
    }
}
