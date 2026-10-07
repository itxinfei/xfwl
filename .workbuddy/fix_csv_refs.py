# -*- coding: utf-8 -*-
"""修正主任务 CSV 中《合规开发优先级清单》# 交叉引用的系统性偏移。
权威编号以 合规开发优先级清单.md §3 为准：
#1 R1-1 / #2 R2-2 / #3 R2-3 / #4 R6-1 / #5 R6-2 / #6 R6-3 / #7 R6-5
#8 R1-2/3 / #9 R2-4 / #10 R3-1/2 / #11 R4-1 / #12 R5-1 / #13 R5-2
#14 R5-3 / #15 R6-4 / #16 R10-1 / #17 R9-1/2 / #18 R4-2 / #19 R10-3
"""
import csv, io, os

P = r'D:/MyCode/pinda-tms/docs/需求文档/项目任务清单_导入用.csv'

# 任务ID -> 正确的优先级清单 # 引用
FIX = {
    'T-004': '#4',
    'T-005': '#1',
    'T-006': '#2',
    'T-007': '#3',
    'T-008': '#5',
    'T-009': '#6',
    'T-010': '#7',
    'T-061': '#8',
    'T-062': '#9',
    'T-063': '#10',
    'T-064': '#11',
    'T-065': '#12',
    'T-066': '#13',
    'T-067': '#14',
    'T-068': '#15',
    'T-069': '#16',
    'T-076': '#17',
    'T-077': '#18',
    'T-078': '#19',
}

with open(P, encoding='utf-8-sig', newline='') as f:
    rows = list(csv.reader(f))

h = rows[0]
ci = h.index('对应文档/章节')
changed = []
for r in rows[1:]:
    tid = r[0]
    if tid not in FIX:
        continue
    old = r[ci]
    num = FIX[tid]
    if '合规开发优先级清单' in old:
        # 已含引用 → 替换 #N 部分
        import re
        new = re.sub(r'#[0-9]+(/#[0-9]+)?', num, old)
    else:
        # 未含引用 → 前置补上
        new = '合规开发优先级清单.md ' + num + ' / ' + old
    if new != old:
        r[ci] = new
        changed.append((tid, old, new))

with open(P, 'w', encoding='utf-8-sig', newline='') as f:
    csv.writer(f).writerows(rows)

for tid, old, new in changed:
    print(f'{tid}\n   旧: {old}\n   新: {new}')
print(f'\n共修正 {len(changed)} 条')
