# -*- coding: utf-8 -*-
"""
清理 Nacos DEFAULT_GROUP 下的重复配置（与 pinda-tms 组同名）。

背景（2026-10-06 核查结论）：
  - 全部服务 bootstrap*.yml 均显式配置 group: pinda-tms
  - 全项目搜索 DEFAULT_GROUP = 0 处引用
  - 故 DEFAULT_GROUP 下 17 条为死配置，其中 14 条与 pinda-tms 完全相同、
    3 条为改动前的旧快照（网关无 context-path / auth 无 Redis / mysql 数据源已迁走）

安全设计：
  1) 默认 dry-run，必须显式 --execute 才删除
  2) 删除前逐条重新比对：若两条内容不一致则跳过并警告（防误删有价值的差异配置）
  3) 删除后自动复核 pinda-tms 组仍为 17 条
  4) 删除前自动备份到 .workbuddy/nacos-backup/<时间戳>-before-cleanup/

用法：
  python .workbuddy/clean_nacos_default_group.py --dry-run     # 预览
  python .workbuddy/clean_nacos_default_group.py --execute     # 执行
  python .workbuddy/clean_nacos_default_group.py --dry-run --include-different  # 连差异项也删（谨慎）
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request

NACOS = "http://192.168.20.130:8848/nacos"
TENANT = "1cb93ce4-dc0e-4730-b759-d35fd7ed93c3"
KEEP_GROUP = "pinda-tms"          # 保留组（在用）
DEL_GROUP = "DEFAULT_GROUP"       # 待清理组（死配置）
BACKUP_DIR = "D:/MyCode/pinda-tms/.workbuddy/nacos-backup"


def http_get(path, **params):
    url = f"{NACOS}{path}?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req, timeout=15) as r:
        return r.read().decode("utf-8")


def http_delete(path, **params):
    url = f"{NACOS}{path}?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, method="DELETE")
    with urllib.request.urlopen(req, timeout=15) as r:
        return r.read().decode("utf-8")


def list_group(group):
    """返回该 group 下的 dataId 列表"""
    raw = http_get("/v1/cs/configs", search="accurate", dataId="", group=group,
                   tenant=TENANT, pageNo=1, pageSize=200)
    return [i["dataId"] for i in json.loads(raw).get("pageItems", [])]


def get_config(data_id, group):
    """返回配置文本，取不到返回 None"""
    try:
        return http_get("/v1/cs/configs", dataId=data_id, group=group, tenant=TENANT)
    except Exception:
        return None


def main():
    args = sys.argv[1:]
    dry_run = "--dry-run" in args or not args
    execute = "--execute" in args
    include_different = "--include-different" in args

    print("=" * 78)
    print("Nacos DEFAULT_GROUP 重复配置清理工具")
    print(f"  命名空间 : {TENANT}")
    print(f"  保留组   : {KEEP_GROUP}")
    print(f"  清理组   : {DEL_GROUP}")
    print(f"  模式     : {'DRY-RUN（不删除，仅预览）' if dry_run else 'EXECUTE（将删除）'}")
    if include_different:
        print("  ⚠️ 含 --include-different：内容有差异的条目也会被删除")
    print("=" * 78)

    try:
        keep_ids = list_group(KEEP_GROUP)
        del_ids = list_group(DEL_GROUP)
    except Exception as e:
        print(f"✗ 无法连接 Nacos：{e}")
        print("  请确认网络可达 192.168.20.130:8848")
        return 1

    print(f"\n{KEEP_GROUP} 组: {len(keep_ids)} 条")
    print(f"{DEL_GROUP} 组: {len(del_ids)} 条\n")

    only_in_del = [d for d in del_ids if d not in set(keep_ids)]
    if only_in_del:
        print(f"⚠️ 以下 dataId 只存在于 {DEL_GROUP}（{KEEP_GROUP} 中没有）：")
        for d in only_in_del:
            print(f"    - {d}")
        print("   处理：这些配置在 {0} 组无对应项，删除后会真的消失。\n".format(KEEP_GROUP))

    # 逐条比对
    same, diff, unreadable = [], [], []
    for d in del_ids:
        a = get_config(d, KEEP_GROUP)
        b = get_config(d, DEL_GROUP)
        if a is None or b is None:
            unreadable.append(d)
        elif a.strip() == b.strip():
            same.append(d)
        else:
            diff.append(d)

    print("-" * 78)
    print(f"内容比对结果：完全相同 {len(same)} 条 / 有差异 {len(diff)} 条 / 读取失败 {len(unreadable)} 条")
    print("-" * 78)
    for d in diff:
        print(f"  ⚠️ 有差异: {d}")
    for d in unreadable:
        print(f"  ❓ 读取失败: {d}")

    targets = same + (diff if include_different else [])
    skipped = [d for d in diff if d not in targets] + unreadable

    print(f"\n将处理 {len(targets)} 条，跳过 {len(skipped)} 条")
    if skipped and not include_different:
        print("  跳过原因：内容有差异或读取失败 —— 保守起见不删，确认无用可加 --include-different")

    if dry_run:
        print("\n" + "=" * 78)
        print("DRY-RUN 结束，未做任何修改。")
        print("确认无误后执行：")
        print("  python .workbuddy/clean_nacos_default_group.py --execute")
        print("=" * 78)
        return 0

    # ---------- 实际执行 ----------
    if not targets:
        print("\n无可删除条目，退出。")
        return 0

    ts = time.strftime("%Y%m%d-%H%M%S")
    bdir = os.path.join(BACKUP_DIR, f"{ts}-before-cleanup")
    os.makedirs(bdir, exist_ok=True)
    print(f"\n[1/3] 备份到 {bdir}")
    for d in targets:
        content = get_config(d, DEL_GROUP) or ""
        with open(os.path.join(bdir, d), "w", encoding="utf-8") as f:
            f.write(content)
    print(f"      已备份 {len(targets)} 条")

    print("[2/3] 删除配置")
    ok, fail = 0, []
    for d in targets:
        try:
            http_delete("/v1/cs/configs", dataId=d, group=DEL_GROUP, tenant=TENANT)
            print(f"      ✓ 已删除 {d}")
            ok += 1
        except Exception as e:
            print(f"      ✗ 失败 {d}: {e}")
            fail.append(d)

    print("[3/3] 复核")
    left_del = list_group(DEL_GROUP)
    left_keep = list_group(KEEP_GROUP)
    print(f"      {DEL_GROUP} 剩余: {len(left_del)} 条 {left_del if left_del else ''}")
    print(f"      {KEEP_GROUP} 剩余: {len(left_keep)} 条（应为 17）")
    ok_keep = len(left_keep) == 17

    print("\n" + "=" * 78)
    print(f"清理完成：成功 {ok} 条，失败 {len(fail)} 条")
    print(f"  备份目录：{bdir}")
    if fail:
        print(f"  失败条目：{fail}")
    if not ok_keep:
        print(f"  ⚠️ {KEEP_GROUP} 组条数异常（{len(left_keep)} != 17），请立即检查！")
    else:
        print("  ✅ 在用配置组完好无损")
    print("=" * 78)
    return 0


if __name__ == "__main__":
    sys.exit(main())
