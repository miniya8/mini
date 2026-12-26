# 내 컴퓨터에서만 열리는 작은 서버 (localhost). 창을 닫으면 꺼진다
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json'; '.webmanifest'='application/manifest+json'; '.webp'='image/webp'; '.png'='image/png'; '.mp3'='audio/mpeg'; '.glb'='model/gltf-binary' }
$l = $null
foreach ($port in 8765..8785) { try { $l = New-Object System.Net.HttpListener; $l.Prefixes.Add("http://localhost:$port/"); $l.Start(); break } catch { $l = $null } }
if (-not $l) { Write-Host 'Could not start the local server.'; Read-Host; exit }
Write-Host "http://localhost:$port/   (close this window to stop)"
Start-Process "http://localhost:$port/index.html"
while ($l.IsListening) {
  $c = $l.GetContext(); $r = $c.Response
  try {
    $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/'); if (-not $p) { $p = 'index.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $root $p))
    if ($f.StartsWith($root + [IO.Path]::DirectorySeparatorChar) -and [IO.File]::Exists($f)) {
      $b = [IO.File]::ReadAllBytes($f); $t = $types[[IO.Path]::GetExtension($f).ToLower()]; if ($t) { $r.ContentType = $t }
      $r.Headers.Add('Cache-Control', 'no-cache'); $r.ContentLength64 = $b.Length; $r.OutputStream.Write($b, 0, $b.Length)
    } else { $r.StatusCode = 404 }
  } catch { } finally { try { $r.Close() } catch { } }
}
