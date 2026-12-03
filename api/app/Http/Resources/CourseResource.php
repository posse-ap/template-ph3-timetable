<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'teacher' => $this->teacher,
            'day' => (int) $this->day,
            'period' => (int) $this->period,
            'room' => $this->room,
            'credits' => (int) $this->credits,
            'required' => (bool) $this->required,
            'reviews' => ReviewResource::collection($this->whenLoaded('reviews')),
            'review_access' => $this->when($this->relationLoaded('reviews'), function () use ($request) {
                $user = $request->user('sanctum');
                if (!$user) {
                    return 'guest';
                }
                if ($this->reviews->contains(fn ($review) => (int) $review->user_id === (int) $user->id)) {
                    return 'posted';
                }

                return $user->entries()->where('course_id', $this->id)->where('status', 'approved')->exists()
                    ? 'allowed' : 'unapproved';
            }),
            'tags' => $this->whenLoaded('tags', fn () => $this->tags->pluck('name')->values()),
        ];
    }
}
