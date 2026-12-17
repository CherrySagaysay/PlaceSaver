<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Place;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Events\PlaceChanged;
use App\Http\Resources\PlaceResource;
use App\Traits\ApiResponseTrait;

class PlaceController extends Controller
{
    use ApiResponseTrait;

    /**
     * Display all places belonging to the authenticated user.
     */
    public function index(Request $request)
    {
        $places = $request->user()
            ->places()
            ->latest()
            ->get();

        return $this->successResponse(
            'Places retrieved successfully.',
            [
                'places' => PlaceResource::collection($places)
                    ->resolve($request),
            ]
        );
    }

    /**
     * Store a newly created place.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'address' => ['required', 'string', 'max:255'],
            'category' => ['required', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
            'image' => ['nullable', 'image', 'max:5120'],
        ]);

        if ($request->hasFile('image')) {
            $validated['image_path'] = $request->file('image')
                ->store('places', 'public');
        }

        unset($validated['image']);

        $validated['notes'] = $validated['notes'] ?? '';

        $place = $request->user()
            ->places()
            ->create($validated);

        broadcast(new PlaceChanged(
            userId: (int) $request->user()->id,
            action: 'created',
            placeId: (int) $place->id,
            place: $place->toArray()
        ));

        return $this->successResponse(
            'Place created successfully.',
            [
                'place' => (new PlaceResource($place))
                    ->resolve($request),
            ],
            201
        );
    }

    /**
     * Display a specific place.
     */
    public function show(Request $request, Place $place)
    {
        $place = $request->user()
            ->places()
            ->findOrFail($place->id);

        return $this->successResponse(
            'Place retrieved successfully.',
            [
                'place' => (new PlaceResource($place))
                    ->resolve($request),
            ]
        );
    }

    /**
     * Update an existing place.
     */
    public function update(Request $request, Place $place)
    {
        $place = $request->user()
            ->places()
            ->findOrFail($place->id);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'address' => ['sometimes', 'required', 'string', 'max:255'],
            'category' => ['sometimes', 'required', 'string', 'max:100'],
            'notes' => ['sometimes', 'nullable', 'string'],
            'image' => ['sometimes', 'nullable', 'image', 'max:5120'],
        ]);

        if (array_key_exists('notes', $validated)) {
            $validated['notes'] = $validated['notes'] ?? '';
        }

        if ($request->hasFile('image')) {
            if ($place->image_path) {
                Storage::disk('public')->delete($place->image_path);
            }

            $validated['image_path'] = $request->file('image')
                ->store('places', 'public');
        }

        unset($validated['image']);

        $place->update($validated);

        $place->refresh();

        broadcast(new PlaceChanged(
            userId: (int) $request->user()->id,
            action: 'updated',
            placeId: (int) $place->id,
            place: $place->toArray()
        ));

        return $this->successResponse(
            'Place updated successfully.',
            [
                'place' => (new PlaceResource($place))
                    ->resolve($request),
            ]
        );
    }

    /**
     * Delete an existing place.
     */
    public function destroy(Request $request, Place $place)
    {
        $place = $request->user()
            ->places()
            ->findOrFail($place->id);

        if ($place->image_path) {
            Storage::disk('public')->delete($place->image_path);
        }

        $placeId = (int) $place->id;
        $userId = (int) $request->user()->id;

        $place->delete();

        broadcast(new PlaceChanged(
            userId: $userId,
            action: 'deleted',
            placeId: $placeId
        ));

        return $this->successResponse(
            'Place deleted successfully.'
        );
    }
}
