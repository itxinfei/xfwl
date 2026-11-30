import{D as e,Et as t,S as n}from"./runtime-core.esm-bundler.C41LHvZ2.js";import{a as r,n as i}from"./dist.Bd9Q-09_.js";import{m as a,o}from"./install.CRKTnmyE.js";var s={prefix:Math.floor(Math.random()*1e4),current:0},c=Symbol(`elIdInjection`),l=()=>n()?e(c,s):s,u=e=>{let n=l();!r&&n===s&&a(`IdInjection`,`Looks like you are using server rendering, you must provide a id provider to ensure the hydration process to be succeed
usage: app.provide(ID_INJECTION_KEY, {
  prefix: number,
  current: number,
})`);let c=o();return i(()=>t(e)||`${c.value}-id-${n.prefix}-${n.current++}`)};export{l as n,u as t};