<?php

namespace App\Http\Requests;

use App\Models\Course;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class SaveCourseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->is_admin === true;
    }

    public function rules(): array
    {
        $course = $this->route('course');
        $required = $course ? ['sometimes', 'required'] : ['required'];
        $unique = Rule::unique('courses', 'code');
        if ($course) {
            $unique->ignore($course);
        }

        return [
            'code' => [...$required, 'regex:/^[A-Z]{2,3}[0-9]{3}$/D', $unique],
            'name' => [...$required, 'string', 'max:100'],
            'teacher' => ['nullable', 'string', 'max:50'],
            'day' => [...$required, 'integer', 'between:1,5'],
            'period' => [...$required, 'integer', 'between:1,6'],
            'room' => [...$required, 'string', Rule::excludeIf(fn () => $course && $this->input('room') === $course->room), Rule::exists('rooms', 'code')],
            'credits' => [...$required, 'integer', 'between:1,4'],
            'required' => [...$required, 'boolean:strict'],
        ];
    }

    public function attributes(): array
    {
        return ['code' => '授業コード', 'name' => '授業名', 'teacher' => '担当', 'day' => '曜日',
            'period' => '時限', 'room' => '教室', 'credits' => '単位', 'required' => '必修'];
    }

    public function messages(): array
    {
        return [
            'required' => ':attributeを入力してください',
            'string' => ':attributeは文字で入力してください',
            'integer' => ':attributeは整数で入力してください',
            'between' => ':attributeは:min〜:maxで入力してください',
            'max' => ':attributeは:max文字まで入力できます',
            'boolean' => ':attributeは真偽値で入力してください',
            'code.regex' => '授業コードは英大文字2〜3文字と数字3桁で入力してください',
            'code.unique' => 'その授業コードはすでに使われています',
            'room.exists' => '登録されている教室を入力してください',
        ];
    }

    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }

            $course = $this->route('course');
            $day = (int) ($this->input('day') ?? $course?->day);
            $period = (int) ($this->input('period') ?? $course?->period);
            $room = $this->input('room') ?? $course?->room;
            if ($course && $day === (int) $course->day && $period === (int) $course->period && $room === $course->room) {
                return;
            }

            $conflict = Course::query()->where(compact('day', 'period', 'room'))
                ->when($course, fn ($query) => $query->whereKeyNot($course->id))->first();
            if ($conflict) {
                $weekday = ['月', '火', '水', '木', '金'][$day - 1];
                $validator->errors()->add('room', "{$room} の{$weekday}{$period}にはすでに {$conflict->name} があります");
            }
        }];
    }
}
