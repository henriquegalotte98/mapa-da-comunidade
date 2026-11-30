param([switch]$Remove)
$ErrorActionPreference = 'Stop'
$taskName = 'MapaComunidade-GitHub-Sync'
$projectPath = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$nodePath = (Get-Command node.exe).Source
if ($Remove) {
  Stop-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
  Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue
  Write-Output 'Sincronização automática removida.'
  exit 0
}
$currentUser = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$runnerPath = Join-Path $PSScriptRoot 'run-repo-sync.ps1'
$taskArguments = '-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + $runnerPath + '"'
$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $taskArguments -WorkingDirectory $projectPath
$trigger = New-ScheduledTaskTrigger -AtLogOn -User $currentUser
$principal = New-ScheduledTaskPrincipal -UserId $currentUser -LogonType Interactive -RunLevel Limited
$settings = New-ScheduledTaskSettingsSet -Hidden -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -MultipleInstances IgnoreNew -ExecutionTimeLimit ([TimeSpan]::Zero)
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings -Description 'Sincroniza código verificado do Mapa da Comunidade com o GitHub, sem incluir credenciais.' -Force | Out-Null
Start-ScheduledTask -TaskName $taskName
Write-Output 'Sincronização instalada para o usuário atual e iniciada.'
