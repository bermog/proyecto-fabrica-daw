# Procesos que tienen abierto el worktree: su ruta aparece en la línea de comandos.
# Uso: procesos_wt.ps1 <ruta del worktree> <listar|cerrar>
#   Nunca toca este proceso ni sus padres (la terminal y la sesión de Claude), ni procesos
#   cuya línea de comandos no nombre la ruta. Las terminales se listan como TERMINAL y no
#   se cierran: las cierra el usuario. Salida: <pid>TAB<nombre>TAB<CERRABLE|TERMINAL>.
param([string]$Ruta, [string]$Modo = 'listar')
$ErrorActionPreference = 'SilentlyContinue'
$r = ($Ruta -replace '/', '\').TrimEnd('\')
$protegidos = @{}
$p = $PID
while ($p) { $protegidos[[int]$p] = $true; $p = (Get-CimInstance Win32_Process -Filter "ProcessId=$p").ParentProcessId }
$terminales = 'wezterm-gui|WindowsTerminal|pwsh|powershell|cmd|bash|sh|claude|conhost|OpenConsole|Code|explorer'
$todos = Get-CimInstance Win32_Process
foreach ($x in $todos) {
  if ($protegidos.ContainsKey([int]$x.ProcessId)) { continue }
  $cl = ($x.CommandLine -replace '/', '\')
  if (-not $cl -or $cl.IndexOf($r, [StringComparison]::OrdinalIgnoreCase) -lt 0) { continue }
  $nombre = [IO.Path]::GetFileNameWithoutExtension($x.Name)
  $tipo = if ($nombre -match "^($terminales)$") { 'TERMINAL' } else { 'CERRABLE' }
  "$($x.ProcessId)`t$($x.Name)`t$tipo"
  if ($Modo -eq 'cerrar' -and $tipo -eq 'CERRABLE') { & taskkill /PID $x.ProcessId /T /F *> $null }
}
