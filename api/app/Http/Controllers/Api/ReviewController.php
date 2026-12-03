<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReviewResource;
use App\Models\Course;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReviewController extends Controller
{
    public function store(Request $request, Course $course): ReviewResource
    {
        $review = DB::transaction(function () use ($request, $course) {
            $user = User::query()->lockForUpdate()->findOrFail($request->user()->id);
            abort_unless($user->entries()->where('course_id', $course->id)->where('status', 'approved')->exists(), 403);
            if ($user->reviews()->where('course_id', $course->id)->exists()) {
                throw ValidationException::withMessages(['body' => ['この授業にはもうレビューを書いています']]);
            }
            $validated = $request->validate(['body' => ['required', 'string', 'max:500']], [
                'body.required' => 'レビューを入力してください',
                'body.string' => 'レビューは文字で入力してください',
                'body.max' => 'レビューは500文字以内で入力してください',
            ]);

            return $user->reviews()->create(['course_id' => $course->id, 'body' => $validated['body']])
                ->setRelation('user', $user);
        });

        return new ReviewResource($review);
    }

    public function destroy(Request $request, Review $review): Response
    {
        abort_unless($request->user()->is_admin || (int) $request->user()->id === (int) $review->user_id, 403);
        $review->delete();

        return response()->noContent();
    }
}
