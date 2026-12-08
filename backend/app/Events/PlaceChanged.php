<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PlaceChanged implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public int $userId,
        public string $action,
        public int $placeId,
        public ?array $place = null
    ) {
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('users.' . $this->userId . '.places'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'place.changed';
    }

    public function broadcastWith(): array
    {
        return [
            'action' => $this->action,
            'placeId' => $this->placeId,
            'place' => $this->place,
        ];
    }
}
