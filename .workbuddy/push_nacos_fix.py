# -*- coding: utf-8 -*-
"""向 Nacos 推送配置修补：1) 网关补 pd-web-*/pd-netty 路由 2) auth 补 Redis 显式配置
仅操作 Nacos，不改代码。改动前已备份到 .workbuddy/nacos-backup/20261006/
"""
import io
import os
import urllib.parse
import urllib.request

NS = "1cb93ce4-dc0e-4730-b759-d35fd7ed93c3"
GROUP = "pinda-tms"
BASE = "http://192.168.20.130:8848/nacos"
BACKUP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "nacos-backup", "20261006")


def get(data_id):
    url = "%s/v1/cs/configs?dataId=%s&group=%s&tenant=%s" % (
        BASE, urllib.parse.quote(data_id), GROUP, NS)
    return urllib.request.urlopen(url, timeout=15).read().decode("utf-8")


def publish(data_id, content):
    url = "%s/v1/cs/configs" % BASE
    data = urllib.parse.urlencode({
        "dataId": data_id,
        "group": GROUP,
        "tenant": NS,
        "content": content,
        "type": "yaml",
    }).encode("utf-8")
    req = urllib.request.Request(url, data=data, method="POST")
    return urllib.request.urlopen(req, timeout=20).read().decode("utf-8")


# ---------- 1. 网关补路由 ----------
gw_id = "pd-gateway-test.yml"
gw = io.open(os.path.join(BACKUP, gw_id), encoding="utf-8").read()

ROUTES_ANCHOR = """    pd-authority:
      path: /authority/**
      serviceId: pd-auth-server
"""
NEW_ROUTES = ROUTES_ANCHOR + """    pd-web-manager:
      path: /web-manager/**
      serviceId: pd-web-manager
    pd-web-driver:
      path: /web-driver/**
      serviceId: pd-web-driver
    pd-web-courier:
      path: /web-courier/**
      serviceId: pd-web-courier
    pd-web-customer:
      path: /web-customer/**
      serviceId: pd-web-customer
    pd-netty:
      path: /netty-service/**
      serviceId: pd-netty
"""
assert ROUTES_ANCHOR in gw, "网关配置锚点未找到，已变更？"
assert "pd-web-driver" not in gw, "路由似乎已存在，跳过以免重复"
gw_new = gw.replace(ROUTES_ANCHOR, NEW_ROUTES)

# 网关同时补 Redis（网关引入 pd-tools-j2cache，L2 用 Redis）
REDIS_BLOCK = """
spring:
  redis:
    host: 192.168.20.130
    port: 6379

pinda:
  redis:
    ip: 192.168.20.130
    port: 6379
    password: ""
    database: 0
"""
if "spring:\n  redis:" not in gw_new:
    gw_new = gw_new.rstrip("\n") + "\n" + REDIS_BLOCK

# ---------- 2. auth 服务补 Redis ----------
auth_id = "pd-auth-server-test.yml"
auth = io.open(os.path.join(BACKUP, auth_id), encoding="utf-8").read()

AUTH_ANCHOR = """  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 10MB
      enabled: true
"""
AUTH_REDIS = """  redis:
    host: 192.168.20.130
    port: 6379
""" + AUTH_ANCHOR
assert AUTH_ANCHOR in auth, "auth 配置锚点未找到"
assert "  redis:\n    host:" not in auth, "auth 似乎已有 redis 配置"
auth_new = auth.replace(AUTH_ANCHOR, AUTH_REDIS, 1)

# pinda.redis.* 供 j2cache.yml 占位符解析
if "pinda:\n  redis:" not in auth_new:
    auth_new = auth_new.rstrip("\n") + "\n\npinda:\n  redis:\n    ip: 192.168.20.130\n    port: 6379\n    password: \"\"\n    database: 0\n"

# ---------- 推送 ----------
for did, content in ((gw_id, gw_new), (auth_id, auth_new)):
    r = publish(did, content)
    print("publish", did, "->", r)
    # 回读校验
    back = get(did)
    print("   verify: size=%d, routes_ok=%s, redis_ok=%s" % (
        len(back),
        ("pd-web-driver" in back) if did == gw_id else "-",
        ("192.168.20.130" in back and "redis" in back),
    ))
    # 本地留一份改后版本，便于 diff
    io.open(os.path.join(BACKUP, did + ".new"), "w", encoding="utf-8").write(content)
