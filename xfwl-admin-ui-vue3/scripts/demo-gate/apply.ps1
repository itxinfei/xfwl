# 作者：心飞为你飞
# 主页：https://gitee.com/itxinfei
# 仓库：https://gitee.com/itxinfei/xfwl.git
# 描述：演示站公众号口令门禁的落地脚本——把门禁脚本与二维码放回产物目录，并在 index.html 注入引用（幂等）
# 说明：deploy-demo.ps1 用 robocopy /MIR 镜像产物，会把门禁文件清掉，所以在镜像之后必须再跑本脚本。

param(
  [Parameter(Mandatory = $true)][string]$AdminOut
)

$ErrorActionPreference = 'Stop'
$GateRoot = $PSScriptRoot
$GateJs = Join-Path $GateRoot 'demo-auth.js'
$GateQr = Join-Path $GateRoot 'images\qrcode\mp-account-qrcode.jpg'

if (-not (Test-Path $AdminOut)) { throw "产物目录不存在：$AdminOut" }
if (-not (Test-Path $GateJs)) { throw "门禁脚本缺失：$GateJs" }

Copy-Item $GateJs (Join-Path $AdminOut 'demo-auth.js') -Force

$qrDst = Join-Path $AdminOut 'images\qrcode'
New-Item -ItemType Directory -Force -Path $qrDst | Out-Null
if (Test-Path $GateQr) { Copy-Item $GateQr (Join-Path $qrDst 'mp-account-qrcode.jpg') -Force }

$idxPath = Join-Path $AdminOut 'index.html'
if (-not (Test-Path $idxPath)) { throw "index.html 缺失：$idxPath" }

$idx = Get-Content $idxPath -Raw -Encoding utf8
if ($idx -notmatch 'demo-auth\.js') {
  $tag = '<script src="./demo-auth.js" data-demo-project="xfwl" data-demo-title="心飞物流 TMS" data-demo-qrcode="./images/qrcode/mp-account-qrcode.jpg"></script>'
  if ($idx -notmatch '</head>') { throw "index.html 里找不到 </head>，无法注入门禁引用" }
  $idx = $idx -replace '</head>', ($tag + "`r`n  </head>")
  [System.IO.File]::WriteAllText($idxPath, $idx, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host "  门禁已注入 index.html" -ForegroundColor DarkGray
} else {
  Write-Host "  门禁引用已存在，跳过注入" -ForegroundColor DarkGray
}

Write-Host ("  门禁就绪：" + (Join-Path $AdminOut 'demo-auth.js')) -ForegroundColor DarkGray