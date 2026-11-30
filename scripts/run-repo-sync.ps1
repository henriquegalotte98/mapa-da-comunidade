$ErrorActionPreference = 'Stop'
$nodePath = (Get-Command node.exe).Source
$runnerPath = Join-Path $PSScriptRoot 'repo-sync.js'
$projectPath = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Start-Process -FilePath $nodePath -ArgumentList ('"' + $runnerPath + '" --watch') -WorkingDirectory $projectPath -WindowStyle Hidden -Wait
