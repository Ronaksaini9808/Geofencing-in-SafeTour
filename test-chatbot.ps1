$apiUrl = "https://psnshypeiwovrnelnpdz.functions.supabase.co/ai-chatbot"
$headers = @{
    "Authorization" = "Bearer ab3478b0724e1d52cbeefd0a6586131b0a864f9e7e80e7eb94acb1865aba8950"
    "Content-Type"  = "application/json"
}

$body = @{
    message = "Hello, how are you?"
    language = "en"
    userId = "a23bb3e2-b6c3-4f74-bddd-3d2ec6575f00"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri $apiUrl -Method Post -Headers $headers -Body $body
Write-Host "Chatbot response: $($response.response)"
