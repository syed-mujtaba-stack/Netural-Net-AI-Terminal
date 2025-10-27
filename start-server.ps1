# PowerShell HTTP Server for Agentic AI Chatbot
param(
    [int]$Port = 8000
)

Write-Host "🤖 Starting Agentic AI Chatbot Server..." -ForegroundColor Cyan
Write-Host ""

# Change to script directory
Set-Location $PSScriptRoot

# Create HTTP listener
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")

try {
    $listener.Start()
    Write-Host "🚀 Server running at:" -ForegroundColor Green
    Write-Host "   http://localhost:$Port" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "📝 Instructions:" -ForegroundColor Cyan
    Write-Host "   1. Open the URL above in your browser" -ForegroundColor White
    Write-Host "   2. Click the settings icon (⚙️) to configure your OpenRouter API key" -ForegroundColor White
    Write-Host "   3. Start chatting with your AI assistant!" -ForegroundColor White
    Write-Host ""
    Write-Host "🛑 Press Ctrl+C to stop the server" -ForegroundColor Red
    Write-Host ""

    # Try to open browser
    try {
        Start-Process "http://localhost:$Port"
    } catch {
        Write-Host "⚠️  Could not auto-open browser. Please open http://localhost:$Port manually." -ForegroundColor Yellow
    }

    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        $path = $request.Url.AbsolutePath
        if ($path -eq "/") { $path = "/index.html" }
        
        $filePath = Join-Path $PSScriptRoot $path.TrimStart('/')
        
        if (Test-Path $filePath -PathType Leaf) {
            $content = Get-Content $filePath -Raw -Encoding UTF8
            
            # Set content type based on file extension
            $extension = [System.IO.Path]::GetExtension($filePath).ToLower()
            switch ($extension) {
                ".html" { $response.ContentType = "text/html; charset=utf-8" }
                ".css" { $response.ContentType = "text/css; charset=utf-8" }
                ".js" { $response.ContentType = "application/javascript; charset=utf-8" }
                ".json" { $response.ContentType = "application/json; charset=utf-8" }
                default { $response.ContentType = "text/plain; charset=utf-8" }
            }
            
            $response.StatusCode = 200
            $buffer = [System.Text.Encoding]::UTF8.GetBytes($content)
        } else {
            $response.StatusCode = 404
            $buffer = [System.Text.Encoding]::UTF8.GetBytes("404 - File Not Found")
        }
        
        $response.ContentLength64 = $buffer.Length
        $response.OutputStream.Write($buffer, 0, $buffer.Length)
        $response.OutputStream.Close()
        
        $timestamp = Get-Date -Format "HH:mm:ss"
        $statusColor = if ($response.StatusCode -eq 200) { "Green" } else { "Red" }
        Write-Host "[$timestamp] $($request.HttpMethod) $($request.Url.AbsolutePath) - $($response.StatusCode)" -ForegroundColor $statusColor
    }
} catch [System.Net.HttpListenerException] {
    if ($_.Exception.ErrorCode -eq 5) {
        Write-Host "❌ Access denied. Try running PowerShell as Administrator." -ForegroundColor Red
    } elseif ($_.Exception.ErrorCode -eq 183) {
        Write-Host "❌ Port $Port is already in use. Try a different port with: .\start-server.ps1 -Port 8001" -ForegroundColor Red
    } else {
        Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Unexpected error: $($_.Exception.Message)" -ForegroundColor Red
} finally {
    if ($listener.IsListening) {
        $listener.Stop()
    }
    Write-Host ""
    Write-Host "🛑 Server stopped." -ForegroundColor Yellow
}
