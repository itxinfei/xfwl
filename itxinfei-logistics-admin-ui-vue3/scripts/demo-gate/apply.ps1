# 作者：心飞为你飞
# 主页：https://gitee.com/itxinfei
# 仓库：https://gitee.com/itxinfei/logistics.git
# 描述：演示站公众号口令门禁的落地脚本——把门禁脚本与二维码放回产物目录，并在 index.html 注入引用（幂等）
# 说明：deploy-demo.ps1 用 robocopy /MIR 镜像产物，会把门禁文件清掉，所以在镜像之后必须再跑本脚本。

param(
  [Parameter(Mandatory = $true)][string]$AdminOut,
  # 三端 App 演示产物目录（customer / courier / driver）；不传则只处理后台
  [string[]]$AppOuts = @()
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
  $tag = '<script src="./demo-auth.js" data-demo-project="itxinfei-logistics" data-demo-title="心飞物流 TMS" data-demo-qrcode="./images/qrcode/mp-account-qrcode.jpg"></script>'
  if ($idx -notmatch '</head>') { throw "index.html 里找不到 </head>，无法注入门禁引用" }
  $idx = $idx -replace '</head>', ($tag + "`r`n  </head>")
  [System.IO.File]::WriteAllText($idxPath, $idx, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host "  门禁已注入 index.html" -ForegroundColor DarkGray
} else {
  Write-Host "  门禁引用已存在，跳过注入" -ForegroundColor DarkGray
}

Write-Host ("  门禁就绪：" + (Join-Path $AdminOut 'demo-auth.js')) -ForegroundColor DarkGray

# 三端 App 演示：产物是 uni-app 独立 index.html，首屏本身就是各自登录页，
# 所以用公共 SDK 的 standalone 模式（只浮弹窗，不画骨架），引用走绝对路径避免目录深度差异。
$EndTitles = @{
  customer = '心飞物流 TMS · 客户下单端'
  courier  = '心飞物流 TMS · 骑手端'
  driver   = '心飞物流 TMS · 司机端'
}
foreach ($appOut in $AppOuts) {
  if (-not (Test-Path $appOut)) { Write-Host "  跳过（目录不存在）：$appOut" -ForegroundColor DarkYellow; continue }
  $appIdx = Join-Path $appOut 'index.html'
  if (-not (Test-Path $appIdx)) { Write-Host "  跳过（无 index.html）：$appOut" -ForegroundColor DarkYellow; continue }
  $end = Split-Path -Leaf $appOut
  $title = if ($EndTitles.ContainsKey($end)) { $EndTitles[$end] } else { '心飞物流 TMS' }
  $html = Get-Content $appIdx -Raw -Encoding utf8
  if ($html -match 'demo-gate\.js') {
    Write-Host "  app/$end 门禁已存在，跳过注入" -ForegroundColor DarkGray
    continue
  }
  if ($html -notmatch '</head>') { throw "app/$end 的 index.html 里找不到 </head>，无法注入门禁" }
  $tag = '<script src="/itxinfei-logistics/demo/assets/gate/demo-gate.js" data-demo-project="itxinfei-logistics" data-demo-title="' + $title +
         '" data-demo-code="itxinfei" data-demo-qrcode="/itxinfei-logistics/demo/assets/gate/qrcode.jpg" data-demo-mp-name="心飞为你飞" data-demo-standalone="1"></script>'
  $html = $html -replace '</head>', ($tag + "`r`n  </head>")
  [System.IO.File]::WriteAllText($appIdx, $html, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host "  app/$end 门禁已注入" -ForegroundColor DarkGray
}