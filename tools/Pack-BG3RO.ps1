param([string]$Source="$HOME\Documents\Antigravity\BG3 Mods\BG3RO",[string]$Output="$HOME\Documents\Codex\BG3RO-Moduri",$Only='*')
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$divine="$HOME\Documents\Antigravity\Polyhedron\resources\tools\lslib\Tools\Divine.exe"
$manifest=Get-Content "$PSScriptRoot\..\assets\bg3ro\pachet.json" -Raw -Encoding UTF8|ConvertFrom-Json
New-Item -ItemType Directory -Force $Output|Out-Null
$found=0
foreach($mod in $manifest.windows.mods){
 $slug=[IO.Path]::GetFileNameWithoutExtension($mod.cover)
 if($slug -notlike $Only){continue}
 $pak=Get-Item (Join-Path $Source ([IO.Path]::GetFileName($mod.path)))
 $work=Join-Path $env:TEMP ('BG3RO-pack-'+[guid]::NewGuid())
 & $divine -g bg3 -a extract-package -s $pak.FullName -d $work|Out-Null
 if($LASTEXITCODE){throw $pak.Name}
 $meta=@(Get-ChildItem $work -Recurse -Filter meta.lsx)
 if($meta.Count -ne 1){throw 'meta.lsx'}
 $info=([xml](Get-Content $meta[0].FullName -Raw -Encoding UTF8)).SelectSingleNode("//node[@id='ModuleInfo']")
 $v=$info.SelectSingleNode("attribute[@id='Version64']").value
 if($info.SelectSingleNode("attribute[@id='UUID']").value -ne $mod.uuid -or $info.SelectSingleNode("attribute[@id='Folder']").value -ne $mod.folder -or [long]$v -lt [long]$mod.version64){throw "Metadata invalid: $slug"}
 $hash=(Get-FileHash $pak.FullName).Hash.ToLowerInvariant()
 $path=Join-Path $Output "BG3RO-$slug-$v-$hash.zip"
 if(!(Test-Path $path)){
  $zip=[IO.Compression.ZipFile]::Open($path,'Create')
  try{[void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$pak.FullName,$pak.Name)}finally{$zip.Dispose()}
 }
 $zip=[IO.Compression.ZipFile]::OpenRead($path)
 try{
  if($zip.Entries.Count -ne 1 -or $zip.Entries[0].FullName -cne $pak.Name){throw $path}
  $stream=$zip.Entries[0].Open()
  try{if((Get-FileHash -InputStream $stream).Hash -ne $hash){throw $path}}finally{$stream.Dispose()}
 }finally{$zip.Dispose()}
 $found++
 Write-Output $path
}
if(!$found){throw 'Unknown mod'}
