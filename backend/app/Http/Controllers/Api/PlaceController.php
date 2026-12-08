<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Place;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Events\PlaceChanged;

class PlaceController extends Controller
{
    public function index(Request $request)
    {
        $places = $request->user()
            ->places()
            ->latest()
            ->get()
            ->map(function ($place) use ($request) {
                $place->image_url = $place->image_path
                    ? $request->getSchemeAndHttpHost() . Storage::url($place->image_path)
                    : null;

                return $place;
            });

        return response()->json([
            'message' => 'Places retrieved successfully.',
            'places' => $places,
        ]);
    }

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

        $place = $request->user()->places()->create($validated);

        $place->image_url = $place->image_path
            ? $request->getSchemeAndHttpHost() . Storage::url($place->image_path)
            : null;

        broadcast(new PlaceChanged(
            userId: (int) $request->user()->id,
            action: 'created',
            placeId: (int) $place->id,
            place: $place->toArray()
        ));

        return response()->json([
            'message' => 'Place created successfully.',
            'place' => $place,
        ], 201);
    }

    public function show(Request $request, Place $place)
    {
        $place = $request->user()
            ->places()
            ->findOrFail($place->id);

        $place->image_url = $place->image_path
            ? $request->getSchemeAndHttpHost() . Storage::url($place->image_path)
            : null;

        return response()->json([
            'message' => 'Place retrieved successfully.',
            'place' => $place,
        ]);
    }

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

        if ($request->hasFile('image')) {
            if ($place->image_path) {
                Storage::disk('public')->delete($place->image_path);
            }

            $validated['image_path'] = $request->file('image')
                ->store('places', 'public');
        }

        unset($validated['image']);

        $place->update($validated);

        $place->image_url = $place->image_path
            ? $request->getSchemeAndHttpHost() . Storage::url($place->image_path)
            : null;

        broadcast(new PlaceChanged(
            userId: (int) $request->user()->id,
            action: 'updated',
            placeId: (int) $place->id,
            place: $place->toArray()
        ));

        return response()->json([
            'message' => 'Place updated successfully.',
            'place' => $place,
        ]);
    }

    public function destroy(Request $request, Place $place)
    {
        $place = $request->user()
            ->places()
            ->findOrFail($place->id);

        if ($place->image_path) {
            Storage::disk('public')->delete($place->image_path);
        }

        $place->delete();

        broadcast(new PlaceChanged(
            userId: (int) $request->user()->id,
            action: 'deleted',
            placeId: (int) $place->id
        ));

        return response()->json([
            'message' => 'Place deleted successfully.',
        ]);
    }
}
