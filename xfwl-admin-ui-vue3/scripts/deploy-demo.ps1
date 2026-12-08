# 作者：心飞为你飞
# 主页：https://gitee.com/itxinfei
# 仓库：https://github.com/itxinfei/xfwl
# 描述：一键发布演示页——构建产物并入主仓库 docs/demo/，推 GitHub 后两站自动部署
#
# 用法：
#   pwsh scripts/deploy-demo.ps1              # 构建 + 同步 + 提交 + 双推（两站随后自动部署）
#   pwsh scripts/deploy-demo.ps1 -SkipBuild   # 复用已有 dist-demo（只改了部署侧配置时）
#   pwsh scripts/deploy-demo.ps1 -BuildApps   # 同时重建三端 App 演示（customer/courier/driver）
#
# 产出位置（都在主仓库里，跟随 docs/ 一起发布）：
#   docs/demo/admin/        后台管理端演示
#   docs/demo/app/<端>/     移动端 H5 演示
#
# 部署机制（2026-12-01 起）：
#   两个站点都是 Git 集成，push 到 GitHub master 即触发自动部署，本脚本不再直接调 wrangler。
#   - GitHub Pages：仓库 master 分支 /docs 目录，生效 1–2 分钟
#   - Cloudflare Pages：项目 xfwl，Git 集成 itxinfei/xfwl master，发布 docs/，生效 45–60 秒
#   推 Gitee 不触发任何部署，只为镜像；触发部署的是 GitHub。
#
# 前置：
#   - 三端 App 产物落在 <端>\dist\build\h5；各端 manifest.json 的 h5.router.base 必须与部署子路径
#     /xfwl/demo/app/<端>/ 一致，否则 tabBar 图标会按根路径 404
param(
    [switch]$SkipBuild,
    [switch]$BuildApps
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot                 # xfwl-admin-ui-vue3
$RepoRoot = Split-Path -Parent $Root                     # xfwl 主仓库
$DocsDemo = Join-Path $RepoRoot "docs\demo"
$AdminOut = Join-Path $DocsDemo "admin"
$Dist = Join-Path $Root "dist-demo"

if (-not $SkipBuild) {
    Write-Host "[1/4] 构建演示页（相对 base，挂任意子路径都能跑）" -ForegroundColor Cyan
    Push-Location $Root
    try {
        $env:NODE_OPTIONS = "--max-old-space-size=6144"
        node node_modules\vite\bin\vite.js build --mode demo
        if ($LASTEXITCODE -ne 0) { throw "vite build 失败，退出码 $LASTEXITCODE" }
    } finally {
        Pop-Location
    }
}

if (-not (Test-Path (Join-Path $Dist "index.html"))) { throw "缺少 $Dist\index.html，请先构建" }

# App 演示三端：先按需构建，再把已有产物合并进 dist-demo\app\<端>
$Mobile = Join-Path $RepoRoot "xfwl-mobile"
$Ends = @("customer", "courier", "driver")
if ($BuildApps) {
    Write-Host "[2/4] 构建三端 App 演示（demo 模式）" -ForegroundColor Cyan
    foreach ($end in $Ends) {
        $endDir = Join-Path $Mobile $end
        $uni = Join-Path $endDir "node_modules\.bin\uni.cmd"
        if (-not (Test-Path $uni)) { Write-Host "  跳过 $end（未安装依赖）"; continue }
        Push-Location $endDir
        try {
            $env:NODE_OPTIONS = "--max-old-space-size=4096"
            & $uni build --mode demo | Out-Null
            if ($LASTEXITCODE -ne 0) { throw "$end 构建失败，退出码 $LASTEXITCODE" }
            Write-Host "  ✓ $end"
        } finally {
            Pop-Location
        }
    }
}
foreach ($end in $Ends) {
    $h5 = Join-Path $Mobile "$end\dist\build\h5"
    if (Test-Path (Join-Path $h5 "index.html")) {
        robocopy $h5 (Join-Path $Dist "app\$end") /MIR /NFL /NDL /NJH /NJS | Out-Null
        if ($LASTEXITCODE -ge 8) { throw "同步 app/$end 失败，退出码 $LASTEXITCODE" }
        Write-Host "  + app/$end" -ForegroundColor DarkGray
    }
}

Write-Host "[3/4] 同步产物到主仓库 docs/demo" -ForegroundColor Cyan
# 只同步后台自身产物；app 子目录单独同步到 docs/demo/app，避免在 admin 下出现重复的一份
# images/preview 是真实代码里的界面截图素材（public 下保留），演示站零引用且 7.9MB，产物不同步
robocopy $Dist $AdminOut /MIR /XD (Join-Path $Dist "app") (Join-Path $Dist "images\preview") /NFL /NDL /NJH /NJS | Out-Null
if ($LASTEXITCODE -ge 8) { throw "同步 admin 失败，退出码 $LASTEXITCODE" }
$srcApps = Join-Path $Dist "app"
if (Test-Path $srcApps) {
    robocopy $srcApps (Join-Path $DocsDemo "app") /MIR /NFL /NDL /NJH /NJS | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "同步 app 失败，退出码 $LASTEXITCODE" }
}
# /MIR 会删掉门禁文件、覆盖被注入过的 index.html，镜像完必须重新落地公众号门禁（后台 + 三端）
$appOuts = @()
foreach ($end in $Ends) {
    $p = Join-Path $DocsDemo "app\$end"
    if (Test-Path (Join-Path $p "index.html")) { $appOuts += $p }
}
& (Join-Path $Root "scripts\demo-gate\apply.ps1") -AdminOut $AdminOut -AppOuts $appOuts

Write-Host "[4/4] 提交并双推（两站随后自动部署）" -ForegroundColor Cyan
git -C $RepoRoot add -- docs/demo
$changed = (git -C $RepoRoot status --porcelain -- docs/demo | Measure-Object).Count
if ($changed -eq 0) {
    Write-Host "  产物无变化，跳过提交" -ForegroundColor DarkGray
} else {
    git -C $RepoRoot -c core.safecrlf=false commit -q -m "chore: 更新演示站产物 $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
    git -C $RepoRoot push
    if ($LASTEXITCODE -ne 0) { throw "推送到 Gitee 失败" }
    $remotes = git -C $RepoRoot remote
    if ($remotes -contains "github") {
        # GitHub 推送必须绕开本地代理，否则大文件会被掐断；
        # SSH 通道（22/443）偶发 Connection reset，重试到成功为止
        $pushed = $false
        for ($i = 1; $i -le 5; $i++) {
            git -C $RepoRoot -c http.https://github.com.proxy= -c http.version=HTTP/1.1 push github master
            if ($LASTEXITCODE -eq 0) { $pushed = $true; break }
            Write-Host "  GitHub 推送第 $i 次失败，6 秒后重试" -ForegroundColor Yellow
            Start-Sleep -Seconds 6
        }
        if (-not $pushed) { throw "推送到 GitHub 失败" }
    } else {
        Write-Host "  未配置 github 远端，跳过（两站不会更新）" -ForegroundColor Yellow
    }
}

Write-Host "完成，两站约 1 分钟后自动生效：" -ForegroundColor Green
Write-Host "  GitHub     https://itxinfei.github.io/xfwl/" -ForegroundColor Green
Write-Host "  Cloudflare https://itxinfei-xfwl.pages.dev/xfwl/" -ForegroundColor Green
Write-Host "  后台演示   .../xfwl/demo/admin/" -ForegroundColor Green
Write-Host "  客户端 H5  .../xfwl/demo/app/customer/" -ForegroundColor Green
Write-Host "  快递员端   .../xfwl/demo/app/courier/" -ForegroundColor Green
Write-Host "  司机端     .../xfwl/demo/app/driver/" -ForegroundColor Green
