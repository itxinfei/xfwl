# 作者：心飞为你飞
# 主页：https://gitee.com/itxinfei
# 仓库：https://github.com/itxinfei/xfwl
# 描述：一键发布演示页——构建产物直接并入主仓库 docs/demo/，官网与演示同属一个站点
#
# 用法：
#   pwsh scripts/deploy-demo.ps1                  # 构建 + 同步 + 提交推送主仓库 + Cloudflare
#   pwsh scripts/deploy-demo.ps1 -GitHubOnly      # 只提交推送主仓库（不动 Cloudflare）
#   pwsh scripts/deploy-demo.ps1 -CloudflareOnly  # 只发 Cloudflare（不动 git）
#   pwsh scripts/deploy-demo.ps1 -SkipBuild       # 复用已有 dist-demo（只改了部署侧配置时）
#   pwsh scripts/deploy-demo.ps1 -BuildApps       # 同时重建三端 App 演示（customer/courier/driver）
#
# 产出位置（都在主仓库里，跟随 docs/ 一起发布）：
#   docs/demo/admin/        后台管理端演示
#   docs/demo/app/<端>/     移动端 H5 演示
#
# 前置：
#   - 主仓库 remote 已配好并登录（GitHub 推送凭据）
#   - Cloudflare 需设置 $env:CLOUDFLARE_API_TOKEN（带 Cloudflare Pages: Edit 权限）
#   - 三端 App 产物落在 <端>\dist\build\h5；各端 manifest.json 的 h5.router.base 必须与部署子路径
#     /demo/app/<端>/ 一致，否则 tabBar 图标会按根路径 404
param(
    [switch]$GitHubOnly,
    [switch]$CloudflareOnly,
    [switch]$SkipBuild,
    [switch]$BuildApps
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot                 # xfwl-admin-ui-vue3
$RepoRoot = Split-Path -Parent $Root                     # xfwl 主仓库
$DocsDemo = Join-Path $RepoRoot "docs\demo"
$AdminOut = Join-Path $DocsDemo "admin"
$Dist = Join-Path $Root "dist-demo"
$CfProject = "xfwl"

if (-not $SkipBuild) {
    Write-Host "[1/5] 构建演示页（相对 base，挂任意子路径都能跑）" -ForegroundColor Cyan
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
    Write-Host "[2/5] 构建三端 App 演示（demo 模式）" -ForegroundColor Cyan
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

Write-Host "[3/5] 同步产物到主仓库 docs/demo" -ForegroundColor Cyan
# 只同步后台自身产物；app 子目录单独同步到 docs/demo/app，避免在 admin 下出现重复的一份
robocopy $Dist $AdminOut /MIR /XD (Join-Path $Dist "app") /NFL /NDL /NJH /NJS | Out-Null
if ($LASTEXITCODE -ge 8) { throw "同步 admin 失败，退出码 $LASTEXITCODE" }
$srcApps = Join-Path $Dist "app"
if (Test-Path $srcApps) {
    robocopy $srcApps (Join-Path $DocsDemo "app") /MIR /NFL /NDL /NJH /NJS | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "同步 app 失败，退出码 $LASTEXITCODE" }
}

if (-not $CloudflareOnly) {
    Write-Host "[4/5] 提交并推送主仓库（只提交 docs/demo 相关路径）" -ForegroundColor Cyan
    git -C $RepoRoot add -- docs/demo .gitignore
    $changed = (git -C $RepoRoot status --porcelain -- docs/demo .gitignore | Measure-Object).Count
    if ($changed -eq 0) {
        Write-Host "  产物无变化，跳过提交"
    } else {
        git -C $RepoRoot commit -q -m "chore: 更新演示站产物 $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
        # 两个远端都推，保证 Gitee 与 GitHub 内容一致（github 远端不存在时跳过）
        git -C $RepoRoot push
        if ($LASTEXITCODE -ne 0) { throw "推送到 Gitee 失败" }
        $remotes = git -C $RepoRoot remote
        if ($remotes -contains "github") {
            git -C $RepoRoot push github master
            if ($LASTEXITCODE -ne 0) { throw "推送到 GitHub 失败" }
        }
    }
}

if (-not $GitHubOnly) {
    Write-Host "[5/5] 部署到 Cloudflare Pages($CfProject)" -ForegroundColor Cyan
    $Staging = Join-Path $Root ".cf-staging"
    if (Test-Path $Staging) { Remove-Item $Staging -Recurse -Force }
    New-Item -ItemType Directory -Path $Staging -Force | Out-Null
    # Cloudflare 的根目录没有项目名这一层，客户端 H5 的绝对 base 是 /xfwl/...，
    # 所以把整站放到 /xfwl/ 子目录下，保证 CF 与 GitHub Pages 路径完全一致。
    # 只复制 git 跟踪的文件：docs 工作区里还留着未入库的内部资料（需求文档、中间件手册、宣传视频），
    # 整目录 robocopy 会把它们一起传到公网。
    $target = Join-Path $Staging "xfwl"
    New-Item -ItemType Directory -Path $target -Force | Out-Null
    $tracked = git -C $RepoRoot -c core.quotepath=false ls-files -- docs
    foreach ($rel in $tracked) {
        $dstRel = $rel.Substring(5)                       # 去掉前缀 "docs/"
        $dstPath = Join-Path $target $dstRel
        $dstDir = Split-Path -Parent $dstPath
        if (-not (Test-Path $dstDir)) { New-Item -ItemType Directory -Path $dstDir -Force | Out-Null }
        Copy-Item -LiteralPath (Join-Path $RepoRoot $rel) -Destination $dstPath -Force
    }
    Write-Host "  staging 文件数 $($tracked.Count)" -ForegroundColor DarkGray
    $landing = @'
<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>心飞物流 TMS</title>
<meta http-equiv="refresh" content="0;url=/xfwl/"></head>
<body><a href="/xfwl/">进入 心飞物流 TMS</a></body></html>
'@
    [IO.File]::WriteAllText((Join-Path $Staging "index.html"), $landing, (New-Object Text.UTF8Encoding($false)))
    [IO.File]::WriteAllText((Join-Path $Staging "_redirects"), "/ /xfwl/ 302`n", (New-Object Text.UTF8Encoding($false)))
    Push-Location $Staging
    try {
        # 项目不存在时先建（Pages 项目名 = 站点子域 xfwl.pages.dev）
        $projects = (wrangler pages project list 2>$null | Out-String)
        if ($projects -notmatch $CfProject) {
            Write-Host "  Pages 项目 $CfProject 不存在，先创建" -ForegroundColor DarkGray
            wrangler pages project create $CfProject --production-branch main
            if ($LASTEXITCODE -ne 0) { throw "创建 Cloudflare Pages 项目失败" }
        }
        wrangler pages deploy . --project-name $CfProject --branch main --commit-dirty=true
        if ($LASTEXITCODE -ne 0) { throw "wrangler 部署失败，退出码 $LASTEXITCODE" }
    } finally {
        Pop-Location
        Remove-Item $Staging -Recurse -Force -ErrorAction SilentlyContinue
    }
}

Write-Host "完成：" -ForegroundColor Green
Write-Host "  官网       https://itxinfei.github.io/xfwl/" -ForegroundColor Green
Write-Host "  后台演示   https://itxinfei.github.io/xfwl/demo/admin/" -ForegroundColor Green
Write-Host "  客户端 H5  https://itxinfei.github.io/xfwl/demo/app/customer/" -ForegroundColor Green
Write-Host "  快递员端   https://itxinfei.github.io/xfwl/demo/app/courier/" -ForegroundColor Green
Write-Host "  司机端     https://itxinfei.github.io/xfwl/demo/app/driver/" -ForegroundColor Green
