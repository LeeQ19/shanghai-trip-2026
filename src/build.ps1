# 카드뉴스 PPTX 생성 + PNG 추출 (Windows, PowerPoint, Node.js 필요)
# 사용법: 저장소 루트에 템플릿 "카드뉴스_5.pptx"를 두고  powershell -ExecutionPolicy Bypass -File src\build.ps1
$ErrorActionPreference = "Stop"
$src = Split-Path -Parent $MyInvocation.MyCommand.Path
$proj = Split-Path -Parent $src
$tplFile = Join-Path $proj "카드뉴스_5.pptx"
$work = Join-Path $proj ".build"
$tpl = Join-Path $work "tpl"
$build = Join-Path $work "pkg"
$pptx = Join-Path $proj "카드뉴스_상하이.pptx"
$imgDir = Join-Path $proj "카드뉴스_이미지"
if (-not (Test-Path -LiteralPath $tplFile)) { throw "템플릿 파일이 없습니다: $tplFile" }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
if (Test-Path -LiteralPath $work) { Remove-Item -LiteralPath $work -Recurse -Force }
New-Item -ItemType Directory -Force $work | Out-Null
[System.IO.Compression.ZipFile]::ExtractToDirectory($tplFile, $tpl)

node (Join-Path $src "gen.js") $tpl $build
if ($LASTEXITCODE -ne 0) { throw "gen.js 실패" }

if (Test-Path -LiteralPath $pptx) { Remove-Item -LiteralPath $pptx -Force }
$zip = [System.IO.Compression.ZipFile]::Open($pptx, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  $files = Get-ChildItem -LiteralPath $build -Recurse -File
  $first = $files | Where-Object { $_.Name -eq "[Content_Types].xml" }
  $rest = $files | Where-Object { $_.Name -ne "[Content_Types].xml" }
  foreach ($f in @($first) + @($rest)) {
    $rel = $f.FullName.Substring($build.Length + 1).Replace("\", "/")
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal)
  }
} finally { $zip.Dispose() }

New-Item -ItemType Directory -Force $imgDir | Out-Null
$ppt = New-Object -ComObject PowerPoint.Application
try {
  $pres = $ppt.Presentations.Open($pptx, $true, $false, $false)
  $n = $pres.Slides.Count
  for ($i = 1; $i -le $n; $i++) {
    $name = "상하이_카드뉴스_{0:D2}.png" -f $i
    $pres.Slides.Item($i).Export((Join-Path $imgDir $name), "PNG", 1080, 1080)
  }
  $pres.Close()
} finally { $ppt.Quit() }
"exported $n slides"
