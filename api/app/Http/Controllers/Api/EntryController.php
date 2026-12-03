<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CourseResource;
use App\Models\Course;
use App\Models\TimetableEntry;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class EntryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $entries = $request->user()->entries()->with('course')->orderBy('id')->get();

        return response()->json(['data' => $entries->map(fn ($entry) => $this->serialize($entry))]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate(['course_id' => ['required', 'integer', 'exists:courses,id']]);
        $course = Course::findOrFail($data['course_id']);

        $entry = DB::transaction(function () use ($request, $course) {
            $user = User::query()->lockForUpdate()->findOrFail($request->user()->id);
            if ($user->entries()->where('course_id', $course->id)->exists()) {
                throw ValidationException::withMessages(['course_id' => ['その授業にはすでに申請しています']]);
            }
            $conflicting = $user->entries()->whereIn('status', ['pending', 'approved'])
                ->whereHas('course', fn ($query) => $query->where('day', $course->day)->where('period', $course->period))
                ->exists();
            if ($conflicting) {
                throw ValidationException::withMessages(['course_id' => ['その曜日・時限にはすでに授業が登録されています']]);
            }

            return $user->entries()->create(['course_id' => $course->id])->refresh()->setRelation('course', $course);
        });

        return response()->json(['data' => $this->serialize($entry)], 201);
    }

    public function destroy(Request $request, int $entry): Response
    {
        $entry = $request->user()->entries()->findOrFail($entry);
        if (!$request->user()->entries()->whereKey($entry->id)->where('status', 'pending')->delete()) {
            throw ValidationException::withMessages(['entry' => ['承認や却下が決まった申請は取り消せません']]);
        }

        return response()->noContent();
    }

    private function serialize(TimetableEntry $entry): array
    {
        return ['id' => $entry->id, 'status' => $entry->status, 'course' => new CourseResource($entry->course)];
    }
}
