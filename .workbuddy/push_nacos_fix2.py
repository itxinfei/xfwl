# -*- coding: utf-8 -*-
"""第二轮：给网关与 auth 服务补 j2cache 显式配置（redis.yml 未被加载，导致 L2 走 localhost）"""
import io
import os
import urllib.parse
import urllib.request

NS = "1cb93ce4-dc0e-4730-b759-d35fd7ed93c3"
GROUP = "pinda-tms"
BASE = "http://192.168.20.130:8848/nacos"
BACKUP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "nacos-backup", "20261006")

J2CACHE = """
j2cache:
  config-location: classpath:j2cache.properties
  open-spring-cache: true
  cache-clean-mode: passive
  allow-null-values: true
  redis-client: lettuce
  l2-cache-open: true
  broadcast: net.oschina.j2cache.cache.support.redis.SpringRedisPubSubPolicy
  L1:
    provider_class: caffeine
  L2:
    provider_class: net.oschina.j2cache.cache.support.redis.SpringRedisProvider
    config_section: lettuce
  sync_ttl_to_redis: true
  default_cache_null_object: false
  serialization: json
  lettuce:
    mode: single
    storage: generic
    channel: j2cache
    scheme: redis
    hosts: 192.168.20.130:6379
    password: ""
    database: 0
    maxTotal: 100
    maxIdle: 10
    minIdle: 10
    timeout: 10000
  caffeine:
    properties: /j2cache/caffeine.properties
"""


def get(data_id):
    return urllib.request.urlopen(
        "%s/v1/cs/configs?dataId=%s&group=%s&tenant=%s" % (BASE, urllib.parse.quote(data_id), GROUP, NS),
        timeout=15).read().decode("utf-8")


def publish(data_id, content):
    data = urllib.parse.urlencode({"dataId": data_id, "group": GROUP, "tenant": NS,
                                   "content": content, "type": "yaml"}).encode("utf-8")
    return urllib.request.urlopen(
        urllib.request.Request("%s/v1/cs/configs" % BASE, data=data, method="POST"),
        timeout=20).read().decode("utf-8")


for did in ("pd-gateway-test.yml", "pd-auth-server-test.yml"):
    cur = get(did)
    if "j2cache:" in cur:
        print("skip", did, "(j2cache 已存在)")
        continue
    new = cur.rstrip("\n") + "\n" + J2CACHE
    print("publish", did, "->", publish(did, new))
    io.open(os.path.join(BACKUP, did + ".new"), "w", encoding="utf-8").write(new)
    back = get(did)
    print("   verify j2cache=%s, hosts_ok=%s" % ("j2cache:" in back, "192.168.20.130:6379" in back))
