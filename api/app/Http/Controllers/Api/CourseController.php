<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveCourseRequest;
use App\Http\Resources\CourseResource;
use App\Models\Course;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CourseController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $day = $request->validate(['day' => ['nullable', 'integer', 'between:1,5']])['day'] ?? null;

        return CourseResource::collection(
            Course::query()
                ->when($day !== null, fn ($query) => $query->where('day', $day))
                ->orderBy('day')->orderBy('period')->orderBy('id')->get()
        );
    }

    public function show(Course $course): CourseResource
    {
        return new CourseResource($course->load(['tags', 'reviews.user:id,name']));
    }
    public function store(SaveCourseRequest $request): CourseResource
    {
        $course = new Course;
        $course->forceFill($request->validated())->save();

        return new CourseResource($course);
    }

    public function update(SaveCourseRequest $request, Course $course): CourseResource
    {
        $course->forceFill($request->validated())->save();

        return new CourseResource($course);
    }
}
