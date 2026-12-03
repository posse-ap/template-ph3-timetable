<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Database\Factories\TimetableEntryFactory;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class EntryTest extends TestCase
{
    use DatabaseTransactions;

    public function test_student_can_submit_and_cancel_pending_entry(): void
    {
        $this->actingAs($student = User::factory()->create());
        $id = $this->postJson('/api/me/entries', ['course_id' => 1])
            ->assertCreated()->assertJsonPath('data.status', 'pending')->json('data.id');
        $this->assertDatabaseHas('timetable_entries', ['id' => $id, 'user_id' => $student->id]);
        $this->deleteJson("/api/me/entries/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('timetable_entries', ['id' => $id]);
    }

    public function test_only_own_entries_are_listed_and_cancelled(): void
    {
        $other = TimetableEntryFactory::new()->create(['course_id' => 1]);
        $this->actingAs($student = User::factory()->create());
        $own = TimetableEntryFactory::new()->create(['user_id' => $student->id, 'course_id' => 2]);
        $this->getJson('/api/me/entries')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $own->id);
        $this->deleteJson("/api/me/entries/{$other->id}")->assertNotFound();
        $this->assertDatabaseHas('timetable_entries', ['id' => $other->id]);
    }

    public function test_duplicate_request_returns_validation_error(): void
    {
        $this->actingAs(User::factory()->create());
        $this->postJson('/api/me/entries', ['course_id' => 1])->assertCreated();
        $this->postJson('/api/me/entries', ['course_id' => 1])->assertUnprocessable()->assertJsonValidationErrors('course_id');
    }

    public function test_guest_cannot_read_or_submit_entries(): void
    {
        $this->getJson('/api/me/entries')->assertUnauthorized();
        $this->postJson('/api/me/entries', ['course_id' => 1])->assertUnauthorized();
    }
}
