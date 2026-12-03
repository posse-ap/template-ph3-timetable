<?php

namespace Tests\Feature\Api;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class CourseTest extends TestCase
{
    use DatabaseTransactions;

    private function course(): array
    {
        return ['code' => 'TST997', 'name' => '集中講義', 'teacher' => null, 'day' => 5,
            'period' => 6, 'room' => 'J302', 'credits' => 4, 'required' => true];
    }

    public static function invalidFields(): array
    {
        return [
            'code missing' => ['code', null],
            'code format' => ['code', 'bad'],
            'code duplicate' => ['code', 'CS101'],
            'name length' => ['name', str_repeat('授', 101)],
            'teacher length' => ['teacher', str_repeat('先', 51)],
            'day range' => ['day', 6],
            'period type' => ['period', 'first'],
            'room missing' => ['room', 'UNKNOWN'],
            'credits range' => ['credits', 0],
            'required type' => ['required', 'true'],
        ];
    }

    #[DataProvider('invalidFields')]
    public function test_invalid_course_field_does_not_save(string $field, mixed $value): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $data = array_replace($this->course(), [$field => $value]);
        $this->postJson('/api/courses', $data)->assertUnprocessable()->assertJsonValidationErrors($field);
        $this->assertDatabaseMissing('courses', ['name' => '集中講義']);
    }

    public function test_guest_cannot_create_or_edit(): void
    {
        $this->postJson('/api/courses', $this->course())->assertUnauthorized();
        $this->patchJson('/api/courses/1', ['name' => '変更'])->assertUnauthorized();
        $this->assertDatabaseHas('courses', ['id' => 1, 'name' => 'プログラミング入門']);
    }

    public function test_student_cannot_create_or_edit(): void
    {
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/courses', $this->course())->assertForbidden();
        $this->patchJson('/api/courses/1', [])->assertForbidden();
        $this->assertDatabaseMissing('courses', ['code' => 'TST997']);
    }

    public function test_staff_can_create_and_edit_own_slot(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $id = $this->postJson('/api/courses', $this->course())->assertCreated()->json('data.id');
        $this->patchJson("/api/courses/{$id}", ['day' => 5, 'period' => 6, 'room' => 'J302', 'credits' => 2])
            ->assertOk()->assertJsonPath('data.credits', 2);
        $this->assertDatabaseHas('courses', ['id' => $id, 'name' => '集中講義', 'credits' => 2]);
    }

    public function test_room_overlap_is_rejected_for_both_create_and_update(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $slot = ['day' => 1, 'period' => 1, 'room' => 'J201'];
        $this->postJson('/api/courses', array_replace($this->course(), $slot))
            ->assertUnprocessable()->assertJsonValidationErrors('room');
        $course = Course::where('code', 'EC100')->firstOrFail();
        $this->patchJson("/api/courses/{$course->id}", $slot)->assertUnprocessable()->assertJsonValidationErrors('room');
        $this->assertDatabaseHas('courses', ['id' => $course->id, 'room' => 'A101']);
    }
}
