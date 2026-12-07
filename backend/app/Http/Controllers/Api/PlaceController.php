<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Place;
use Illuminate\Http\Request;

class PlaceController extends Controller
{
    /**
     * Display all places belonging to the authenticated user.
     */
    public function index(Request $request)
    {
        $places = $request->user()
            ->places()
            ->latest()
            ->get();

        return response()->json([
            'message' => 'Places retrieved successfully.',
            'places' => $places,
        ]);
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
            'image_path' => ['nullable', 'string', 'max:255'],
        ]);

        $place = $request->user()->places()->create($validated);

        return response()->json([
            'message' => 'Place created successfully.',
            'place' => $place,
        ], 201);
    }

    /**
     * Display the specified place.
     */
    public function show(Request $request, Place $place)
    {
        $place = $request->user()
            ->places()
            ->findOrFail($place->id);

        return response()->json([
            'message' => 'Place retrieved successfully.',
            'place' => $place,
        ]);
    }

    /**
     * Update the specified place.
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
            'image_path' => ['sometimes', 'nullable', 'string', 'max:255'],
        ]);

        $place->update($validated);

        return response()->json([
            'message' => 'Place updated successfully.',
            'place' => $place,
        ]);
    }

    /**
     * Delete the specified place.
     */
    public function destroy(Request $request, Place $place)
    {
        $place = $request->user()
            ->places()
            ->findOrFail($place->id);

        $place->delete();

        return response()->json([
            'message' => 'Place deleted successfully.',
        ]);
    }
}
