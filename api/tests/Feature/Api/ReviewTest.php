<?php

namespace Tests\Feature\Api;

use App\Models\User;
use Database\Factories\TimetableEntryFactory;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use DatabaseTransactions;

    private function student(?string $status): User
    {
        $user = User::factory()->create();
        if ($status !== null) {
            TimetableEntryFactory::new()->create(['user_id' => $user->id, 'course_id' => 1, 'status' => $status]);
        }

        return $user;
    }

    public static function accessCases(): array
    {
        return [['pending'], ['rejected'], [null]];
    }

    #[DataProvider('accessCases')]
    public function test_only_approved_students_can_post(?string $status): void
    {
        $user = $this->student($status);
        $this->actingAs($user)->postJson('/api/courses/1/reviews', ['body' => '感想'])->assertForbidden();
        $this->assertDatabaseMissing('reviews', ['user_id' => $user->id]);
    }

    public function test_guest_cannot_post_or_delete(): void
    {
        $review = $this->student('approved')->reviews()->create(['course_id' => 1, 'body' => '感想']);
        $this->postJson('/api/courses/1/reviews', ['body' => '感想'])->assertUnauthorized();
        $this->deleteJson("/api/reviews/{$review->id}")->assertUnauthorized();
    }

    public static function bodyCases(): array
    {
        return [['授', true], [str_repeat('授', 500), true], [str_repeat('授', 501), false], ['', false], ['  ', false]];
    }

    #[DataProvider('bodyCases')]
    public function test_review_body_boundaries(string $body, bool $valid): void
    {
        $user = $this->student('approved');
        $response = $this->actingAs($user)->postJson('/api/courses/1/reviews', ['body' => $body]);
        if ($valid) {
            $response->assertCreated()->assertJsonPath('data.body', $body)->assertJsonPath('data.author', $user->name);
            $this->assertDatabaseHas('reviews', ['user_id' => $user->id, 'course_id' => 1, 'body' => $body]);
        } else {
            $response->assertUnprocessable()->assertJsonValidationErrors('body');
            $this->assertDatabaseMissing('reviews', ['user_id' => $user->id]);
        }
    }

    public function test_second_review_is_rejected_and_detail_marks_posted(): void
    {
        $user = $this->student('approved');
        $this->actingAs($user)->getJson('/api/courses/1')->assertJsonPath('data.review_access', 'allowed');
        $this->postJson('/api/courses/1/reviews', ['body' => '感想'])->assertCreated();
        $this->getJson('/api/courses/1')->assertJsonPath('data.review_access', 'posted');
        $this->postJson('/api/courses/1/reviews', ['body' => '二件目'])->assertUnprocessable();
        $this->assertDatabaseMissing('reviews', ['user_id' => $user->id, 'body' => '二件目']);
    }

    public static function deletionCases(): array
    {
        return [['author', 204], ['staff', 204], ['other', 403]];
    }

    #[DataProvider('deletionCases')]
    public function test_review_deletion_permissions(string $role, int $expected): void
    {
        $author = $this->student('approved');
        $review = $author->reviews()->create(['course_id' => 1, 'body' => '感想']);
        $actor = match ($role) {
            'author' => $author,
            'staff' => User::factory()->admin()->create(),
            default => User::factory()->create(),
        };
        $this->actingAs($actor)->deleteJson("/api/reviews/{$review->id}")->assertStatus($expected);
        $this->assertSame($expected !== 204, $review->fresh() !== null);
    }
}
