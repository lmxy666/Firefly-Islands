$ErrorActionPreference='Stop'
$project=(Resolve-Path "$PSScriptRoot\..").Path
$dst=Join-Path $project 'Firefly-Win64.zip'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$tmp="$dst.$([guid]::NewGuid()).new"
$zip=[IO.Compression.ZipFile]::Open($tmp,[IO.Compression.ZipArchiveMode]::Create,[Text.Encoding]::UTF8)
try{
    $files=@(Get-ChildItem "$project\Player" -Recurse -File | Where-Object { $_.FullName -notlike '*DoNotShip*' -and $_.Name -notin @('willow.json','throne.json') })
    $files+=Get-ChildItem -LiteralPath $project -Filter '*.md' -File
    $files+=Get-ChildItem -Path "$project\*.cmd" -File
    foreach ($file in $files){
        $name=$file.FullName.Substring($project.Length+1).Replace('\','/')
        [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,$name,$(if($file.Extension -eq ".gguf"){[IO.Compression.CompressionLevel]::NoCompression}else{[IO.Compression.CompressionLevel]::Fastest}))
    }
}finally{$zip.Dispose()}
$check=[IO.Compression.ZipFile]::OpenRead($tmp)
try{
    foreach($name in @("Player/Firefly.exe","Player/UnityPlayer.dll","Player/Firefly_Data/StreamingAssets/Original/firefly/transfer/index.html","Player/Firefly_Data/Managed/Assembly-CSharp.dll")){
        if(!$check.GetEntry($name)){throw "Missing $name"}
    }
}finally{$check.Dispose()}
& "$PSScriptRoot\VerifyBundle.ps1" -Zip $tmp
Move-Item -LiteralPath $tmp -Destination $dst -Force
Get-Item -LiteralPath $dst|Select-Object FullName,Length

$source=Join-Path $project '..\FireflyLocal\firefly'
if(!(Test-Path "$source\index.html")){$source=Join-Path $project 'OriginalSource\firefly'}
$source=(Resolve-Path -LiteralPath $source).Path
$dst=Join-Path $project 'Firefly-UnityProject.zip'
$tmp="$dst.$([guid]::NewGuid()).new"
$zip=[IO.Compression.ZipFile]::Open($tmp,[IO.Compression.ZipArchiveMode]::Create,[Text.Encoding]::UTF8)
try{
    $files=@(Get-ChildItem -LiteralPath "$project\Assets","$project\Packages","$project\ProjectSettings","$project\Tools" -Recurse -File)
    $files+=Get-ChildItem -LiteralPath $project -Filter '*.md' -File
    $files+=Get-Item "$project\.gitignore"
    $files+=Get-ChildItem -Path "$project\*.cmd" -File
    foreach ($file in $files){
        $name=$file.FullName.Substring($project.Length+1).Replace('\','/')
        [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,$name,$(if($file.Extension -eq ".gguf"){[IO.Compression.CompressionLevel]::NoCompression}else{[IO.Compression.CompressionLevel]::Fastest}))
    }
    $models=Join-Path $project 'Player\Firefly_Data\StreamingAssets\LocalChat'
    foreach ($file in Get-ChildItem -LiteralPath $models -File){
        [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,('LocalChat/'+$file.Name),[IO.Compression.CompressionLevel]::NoCompression)
    }
    $art=Join-Path $project '..\ElfStudy'
    if(!(Test-Path "$art\Silverspire.blend")){$art=Join-Path $project 'ElfStudy'}
    foreach ($name in @('silverspire.py','Silverspire.blend')){
        if(Test-Path -LiteralPath "$art\$name"){
            [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,"$art\$name","ElfStudy/$name",[IO.Compression.CompressionLevel]::Fastest)
        }
    }
    foreach ($file in Get-ChildItem -LiteralPath $source -Recurse -File){
        $name='OriginalSource/firefly/'+$file.FullName.Substring($source.Length+1).Replace('\','/')
        [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,$name,$(if($file.Extension -eq ".gguf"){[IO.Compression.CompressionLevel]::NoCompression}else{[IO.Compression.CompressionLevel]::Fastest}))
    }
    $tests=Join-Path (Split-Path $source -Parent) 'tests'
    foreach ($file in Get-ChildItem -LiteralPath $tests -Filter '*.mjs' -File){
        [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,$file.FullName,'OriginalSource/tests/'+$file.Name,[IO.Compression.CompressionLevel]::Fastest)
    }
}finally{$zip.Dispose()}
$check=[IO.Compression.ZipFile]::OpenRead($tmp)
try{
    foreach($name in @('Assets/Firefly.unity','Assets/OriginalGame.cs','LocalChat/qwen-chat.gguf','LocalChat/llama-server.exe','Tools/ResidentCheck.mjs','Tools/Host/LocalBard.cs','Tools/Host/FireflyHost.cs','Tools/Host/SDK/WebView2Loader.dll','OriginalSource/firefly/index.html','OriginalSource/firefly/house-builder.js','OriginalSource/firefly/ui/cloud-atlas.png','OriginalSource/firefly/ui/bloodmoon-atlas.png','OriginalSource/firefly/night-scene.js','OriginalSource/firefly/yun-topography.js','OriginalSource/firefly/yun-walkways.js','OriginalSource/firefly/night-rooms.js','OriginalSource/firefly/night-liturgy.js','OriginalSource/firefly/night-route.js','OriginalSource/firefly/night-masonry.js','OriginalSource/firefly/sky-workshop.js','OriginalSource/firefly/sky-brush.js','OriginalSource/firefly/sky-workshop.css','OriginalSource/firefly/sky-parcels.js','OriginalSource/firefly/sky-stone.js','Tools/SkyWorkshopCheck.mjs','Tools/NightfallCheck.mjs','OriginalSource/tests/nocturne.mjs','OriginalSource/tests/yun-ridge.mjs','OriginalSource/firefly/assets/leaf-brush.rgba.gz','OriginalSource/tests/yun.mjs','ProjectSettings/ProjectVersion.txt')){
        if(!$check.GetEntry($name)){throw "Missing $name"}
    }
}finally{$check.Dispose()}
Move-Item -LiteralPath $tmp -Destination $dst -Force
Get-Item -LiteralPath $dst|Select-Object FullName,Length
