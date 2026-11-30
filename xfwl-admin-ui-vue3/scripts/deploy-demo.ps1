# 作者：心飞为你飞
# 主页：https://gitee.com/itxinfei
# 描述：一键发布演示站——构建一次产物，同时更新 GitHub Pages(itxinfei/xfwl) 与 Cloudflare Pages(xfwl)
#
# 用法：
#   pwsh scripts/deploy-demo.ps1                        # 两端都发
#   pwsh scripts/deploy-demo.ps1 -GitHubOnly            # 只发 GitHub Pages
#   pwsh scripts/deploy-demo.ps1 -CloudflareOnly        # 只发 Cloudflare
#   pwsh scripts/deploy-demo.ps1 -SkipBuild             # 复用已有 dist-demo（只改了部署侧配置时）
#
# 前置：
#   - GitHub 已登录（gh auth login 或已配置 credential）
#   - Cloudflare 需设置 $env:CLOUDFLARE_API_TOKEN（带 Cloudflare Pages: Edit 权限）
param(
    [switch]$GitHubOnly,
    [switch]$CloudflareOnly,
    [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$PublishRepo = Join-Path (Split-Path -Parent $Root) ".demo-publish"
$RepoUrl = "https://github.com/itxinfei/xfwl-demo.git"
$CfProject = "xfwl-demo"
$Dist = Join-Path $Root "dist-demo"

if (-not $SkipBuild) {
    Write-Host "[1/4] 构建演示站（相对 base，一份产物两端通用）" -ForegroundColor Cyan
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

if (-not $CloudflareOnly) {
    Write-Host "[2/4] 同步产物到演示仓库 $PublishRepo" -ForegroundColor Cyan
    if (-not (Test-Path (Join-Path $PublishRepo ".git"))) {
        git clone $RepoUrl $PublishRepo
        if ($LASTEXITCODE -ne 0) { throw "clone $RepoUrl 失败" }
    } else {
        git -C $PublishRepo pull --ff-only
    }

    # 镜像覆盖，保留 .git
    robocopy $Dist $PublishRepo /MIR /XD (Join-Path $PublishRepo ".git") /NFL /NDL /NJH /NJS | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "robocopy 同步失败，退出码 $LASTEXITCODE" }
    # /MIR 会删掉 .nojekyll（源里没有），必须重建，否则下划线分包被 Jekyll 忽略导致白屏
    New-Item -ItemType File -Path (Join-Path $PublishRepo ".nojekyll") -Force | Out-Null

    Write-Host "[3/4] 提交并推送 GitHub Pages" -ForegroundColor Cyan
    git -C $PublishRepo add -A
    $changed = (git -C $PublishRepo status --porcelain | Measure-Object).Count
    if ($changed -eq 0) {
        Write-Host "  产物无变化，跳过提交"
    } else {
        git -C $PublishRepo commit -q -m "chore: 更新演示站产物 $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
        git -C $PublishRepo push
        if ($LASTEXITCODE -ne 0) { throw "推送到 $RepoUrl 失败" }
    }
}

if (-not $GitHubOnly) {
    Write-Host "[4/4] 部署到 Cloudflare Pages($CfProject)" -ForegroundColor Cyan
    if (-not $env:CLOUDFLARE_API_TOKEN) { throw "缺少环境变量 CLOUDFLARE_API_TOKEN" }
    Push-Location $Root
    try {
        wrangler pages deploy $Dist --project-name $CfProject --branch main --commit-dirty=true
        if ($LASTEXITCODE -ne 0) { throw "wrangler 部署失败，退出码 $LASTEXITCODE" }
    } finally {
        Pop-Location
    }
}

Write-Host "完成：https://itxinfei.github.io/xfwl-demo/  |  https://$CfProject.pages.dev/" -ForegroundColor Green
