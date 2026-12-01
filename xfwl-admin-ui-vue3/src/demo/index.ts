/**
 * 作者：心飞为你飞
 * 主页：https://gitee.com/itxinfei
 * 仓库：https://gitee.com/itxinfei/xfwl
 * 描述：演示站运行时装配——接管 axios 适配器、生成演示验证码、给出演示提示
 */

import type { AxiosAdapter, AxiosResponse } from "axios";
import { ElMessage, ElNotification } from "element-plus";

import http from "@/utils/request";
import { AuthStorage } from "@/utils/auth";
import { resolveDemo } from "./mock";

/** 是否演示模式（构建时由 VITE_DEMO 决定，真实环境恒为 false） */
export const isDemo = import.meta.env.VITE_DEMO === "true";

/** 演示账号：任意账号密码都能登录，这里给出页面预填的组合方便访客直接体验 */
export const DEMO_ACCOUNT = { username: "admin", password: "123456" };

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** 画一张演示验证码：不依赖后端，字符随机，带干扰线 */
async function makeCaptcha(): Promise<ArrayBuffer> {
  const canvas = document.createElement("canvas");
  canvas.width = 120;
  canvas.height = 40;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new ArrayBuffer(0);

  ctx.fillStyle = "#f4f7fb";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const chars = "ABCDEFGHJKLMNPQRSTUVWXY3456789";
  const text = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");

  // 干扰线
  for (let i = 0; i < 6; i++) {
    ctx.strokeStyle = `rgba(31,111,235,${0.08 + Math.random() * 0.12})`;
    ctx.beginPath();
    ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.stroke();
  }

  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  [...text].forEach((ch, index) => {
    ctx.save();
    ctx.translate(18 + index * 25, 20 + (Math.random() - 0.5) * 6);
    ctx.rotate((Math.random() - 0.5) * 0.35);
    ctx.fillStyle = ["#1f6feb", "#0f766e", "#b45309", "#7c3aed"][index % 4];
    ctx.fillText(ch, -8, 0);
    ctx.restore();
  });

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  return blob ? await blob.arrayBuffer() : new ArrayBuffer(0);
}

let lastToastAt = 0;

/** 写操作提示做节流，避免连点刷屏 */
function notifyReadonly() {
  const now = Date.now();
  if (now - lastToastAt < 800) return;
  lastToastAt = now;
  ElMessage.info("演示环境：本次操作不会真正保存");
}

/**
 * 演示适配器：所有请求不出网，按接口路径返回本地假数据
 * 返回体保持后端契约 {code,data,msg}，让业务拦截器照常解包
 */
const demoAdapter: AxiosAdapter = async (config) => {
  const hit = resolveDemo(config);
  const method = String(config.method ?? "get").toLowerCase();
  const isBinary = config.responseType === "arraybuffer" || config.responseType === "blob";

  // 轻微延迟，让表格 loading 有过程，观感更接近真实后端
  await sleep(160 + Math.random() * 240);

  let payload: unknown;
  if (isBinary) {
    payload = await makeCaptcha();
  } else {
    const body = hit && "data" in hit ? hit.data : {};
    const isWrite = method !== "get" && !/\/page$|\/list$|\/options$|\/orderMsg$|\/export/.test(String(config.url).split("?")[0]);
    if (isWrite) notifyReadonly();
    payload = { code: 0, data: body, msg: "ok" };
  }

  const response = {
    data: payload,
    status: 200,
    statusText: "OK",
    headers: {},
    config,
    request: {},
  } as AxiosResponse;

  return response;
};

/**
 * 注入演示站兜底样式：
 * 路由过渡在 keep-alive 二次激活时可能停在进入帧（opacity:0），导致页面看起来全白，
 * 演示站直接关掉过渡的透明/位移初态，保证任何页面切过来都立即可见。
 */
function injectDemoStyles(): void {
  if (document.querySelector("style[data-xf-demo]")) return;
  const style = document.createElement("style");
  style.setAttribute("data-xf-demo", "true");
  style.textContent = `
.fade-enter-from, .fade-leave-to,
.fade-slide-enter-from, .fade-slide-leave-to,
.fade-scale-enter-from, .fade-scale-leave-to {
  opacity: 1 !important;
  transform: none !important;
}
.page-container {
  opacity: 1 !important;
  transform: none !important;
}
`;
  document.head.appendChild(style);
}

/**
 * 注入静态演示水印：铺满视口、斜向重复，明示数据为虚构样例。
 * pointer-events 置空，不挡任何点击；重复注入做幂等处理。
 */
function injectDemoWatermark(): void {
  if (document.getElementById("xf-demo-watermark")) return;
  const layer = document.createElement("div");
  layer.id = "xf-demo-watermark";
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText =
    "position:fixed;inset:0;z-index:3000;pointer-events:none;overflow:hidden;";

  const inner = document.createElement("div");
  inner.style.cssText =
    "position:absolute;left:-25%;top:-15%;width:150%;height:130%;display:flex;flex-wrap:wrap;transform:rotate(-24deg);";

  const text = "静态演示 · 数据非真实";
  for (let i = 0; i < 90; i++) {
    const cell = document.createElement("div");
    cell.style.cssText =
      "width:220px;height:104px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;letter-spacing:1px;color:rgba(15,23,42,0.10);white-space:nowrap;user-select:none;";
    cell.textContent = text;
    inner.appendChild(cell);
  }

  layer.appendChild(inner);
  document.body.appendChild(layer);
}

/**
 * 装配演示模式：只在 VITE_DEMO=true 时生效，真实环境调用后立即返回
 */
export function setupDemo(): void {
  if (!isDemo) return;

  http.defaults.adapter = demoAdapter;
  injectDemoStyles();
  injectDemoWatermark();

  // 清掉真实环境遗留的令牌，避免带着过期 token 去请求演示数据
  const token = AuthStorage.getAccessToken();
  if (token && token !== "demo-session-token") {
    AuthStorage.clearAuth();
  }

  // 带具体页面 hash 直达时（分享出来的深链接），自动登录，省掉重复登录步骤；
  // 直接访问站点根路径仍走登录页，保留完整的登录体验
  const hash = window.location.hash;
  if (!token && hash && !hash.startsWith("#/login")) {
    AuthStorage.setTokens("demo-session-token", "demo-session-token", false);
  }

  const baseTitle = document.title.replace(/ · 演示$/, "");
  document.title = `${baseTitle} · 演示`;

  setTimeout(() => {
    ElNotification({
      title: "在线演示环境",
      message: `数据为虚构样例，任何操作都不会真正写入。可直接用 ${DEMO_ACCOUNT.username} / ${DEMO_ACCOUNT.password} 登录，验证码任意填写。`,
      type: "info",
      duration: 8000,
      position: "bottom-right",
    });
  }, 800);
}
