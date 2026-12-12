<?php

namespace App\Http\Requests;

use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;

/**
 * 每個報表頁共用的篩選條件：起訖日期。沒給就用「近 14 個完整日」（台灣時間，不含今天）。
 * 案子由路由 {project} 決定，權限由 Controller 的 authorize() 檢查。
 */
class ReportFilterRequest extends FormRequest
{
    public const DEFAULT_DAYS = 14;

    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'from' => ['nullable', 'date_format:Y-m-d'],
            'to' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:from'],
        ];
    }

    public function to(): CarbonImmutable
    {
        return $this->filled('to')
            ? CarbonImmutable::parse($this->input('to'), 'Asia/Taipei')
            : CarbonImmutable::yesterday('Asia/Taipei');
    }

    public function from(): CarbonImmutable
    {
        return $this->filled('from')
            ? CarbonImmutable::parse($this->input('from'), 'Asia/Taipei')
            : $this->to()->subDays(self::DEFAULT_DAYS - 1);
    }
}
