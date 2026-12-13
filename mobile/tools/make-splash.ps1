Add-Type -AssemblyName System.Drawing
$w = 1290; $h = 2796
$bmp = New-Object System.Drawing.Bitmap $w, $h
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(255, 247, 236))
$icon = [System.Drawing.Image]::FromFile('E:\wordlearn-v2\wordlearn-main\icons\icon-512.png')
$size = [int]($w * 0.45)
$g.InterpolationMode = 'HighQualityBicubic'
$g.DrawImage($icon, ($w - $size) / 2, ($h - $size) / 2, $size, $size)
$bmp.Save('E:\wordlearn-v2\wordlearn-main\mobile\assets\splash.png', [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $icon.Dispose()
Write-Output 'done'
