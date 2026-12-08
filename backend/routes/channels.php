<?php

use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('users.{userId}.places', function (User $user, int $userId) {
    return (int) $user->id === $userId;
});
