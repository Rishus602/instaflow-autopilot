$ErrorActionPreference = "Continue"
Set-Location "d:\OLD_DATA\PERSONAL\INSTAGRAM"
node "3D-THRILLER-STUDIO\scripts\ig_autopilot.mjs" token-health | Out-Null
node "3D-THRILLER-STUDIO\scripts\ig_autopilot.mjs" insights | Out-Null
node "3D-THRILLER-STUDIO\scripts\ig_autopilot.mjs" comments | Out-Null
node "3D-THRILLER-STUDIO\scripts\ig_autopilot.mjs" sync-supabase | Out-Null
& "C:\Program Files\Blender Foundation\Blender 5.3\5.3\python\bin\python.exe" "3D-THRILLER-STUDIO\dashboard\build_dashboard.py" | Out-Null
