<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    // Meta Marketing API：系統工作人員 jas99_report 的永久權杖（只放 .env，不進 git）
    'meta' => [
        'token' => env('META_TOKEN'),
        'version' => env('META_API_VERSION', 'v24.0'),
    ],

    // Google Ads + GA4：james506321@gmail.com 的 OAuth refresh token（tools/ads_raw.sh auth 產生）
    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'refresh_token' => env('GOOGLE_REFRESH_TOKEN'),
        'login_email' => env('GOOGLE_LOGIN_EMAIL'),
        'ads_mcc' => env('GOOGLE_ADS_MCC'),
        'ads_version' => env('GOOGLE_ADS_API_VERSION', 'v25'),
        'ga4_version' => env('GA4_API_VERSION', 'v1beta'),
    ],

];
