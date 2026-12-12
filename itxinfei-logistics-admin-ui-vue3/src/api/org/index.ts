import type { OptionItem } from "@/api/common";
import request from "@/utils/request";

const ORG_BASE_URL = "/api/auth/org";

/** 组织类型：1分公司 2一级转运中心 3二级转运中心 4网点 5自提点（VLG-02） */
export type OrgType = 1 | 2 | 3 | 4 | 5;

/** 组织类型下拉/文案统一口径（与后端 OrgType 枚举一致；与 system/org、transport-line-type 共用） */
export const ORG_TYPE_OPTIONS: { value: OrgType; label: string }[] = [
  { value: 1, label: "分公司" },
  { value: 2, label: "一级转运中心" },
  { value: 3, label: "二级转运中心" },
  { value: 4, label: "网点" },
  { value: 5, label: "自提点" },
];

/** 组织类型文案 */
export function orgTypeLabel(type?: number): string {
  if (type === null || type === undefined) return "-";
  return ORG_TYPE_OPTIONS.find((item) => item.value === type)?.label ?? "-";
}

/** 组织类型标签配色 */
export const ORG_TAG_TYPE: Record<OrgType, "primary" | "success" | "warning" | "info" | "danger"> = {
  1: "primary",
  2: "success",
  3: "warning",
  4: "info",
  5: "danger",
};

/** 取组织类型标签配色，未知类型回落 info */
export function orgTagType(type: OrgType): "primary" | "success" | "warning" | "info" | "danger" {
  return ORG_TAG_TYPE[type] ?? "info";
}

/** 组织节点（树形） */
export interface OrgNode {
  id: number;
  tenantId?: number;
  name: string;
  abbreviation?: string;
  parentId: number;
  orgType: OrgType;
  provinceId?: number;
  cityId?: number;
  countyId?: number;
  /** 归属村（dict_area.id，level=4；仅自提点使用） */
  villageId?: number;
  address?: string;
  contractNumber?: string;
  managerId?: number;
  treePath?: string;
  sortValue?: number;
  /** 状态：0停用 1启用（对齐后端 CoreOrg Integer，见 CommonStatus） */
  status: number;
  /** 简介（后端字段名 description） */
  description?: string;
  latitude?: number;
  longitude?: number;
  businessHours?: string;
  children?: OrgNode[];
  createTime?: string;
}

/** 组织表单提交体 */
export type OrgForm = Partial<OrgNode> & {
  name: string;
  parentId: number;
  orgType: OrgType;
};

/** 组织树 → 通用下拉选项树（{value,label,children}，供 el-tree-select/el-cascader 用） */
export function orgTreeToOptions(nodes: OrgNode[]): OptionItem[] {
  return (nodes ?? []).map((n) => ({
    value: String(n.id),
    label: n.name,
    children: n.children?.length ? orgTreeToOptions(n.children) : undefined,
  }));
}

const OrgAPI = {
  /** 组织树 */
  getTree() {
    return request<unknown, OrgNode[]>({ url: `${ORG_BASE_URL}/tree`, method: "get" });
  },
  /** 组织下拉选项树（对应上游模板的 /api/v1/depts/options） */
  async getOptions(): Promise<OptionItem[]> {
    const tree = await this.getTree();
    return orgTreeToOptions(tree);
  },
  /** 新增组织，返回新组织ID */
  create(data: OrgForm) {
    return request<unknown, number>({ url: `${ORG_BASE_URL}`, method: "post", data });
  },
  /** 修改组织 */
  update(data: OrgForm) {
    return request({ url: `${ORG_BASE_URL}`, method: "put", data });
  },
  /** 删除组织（存在下级时后端拒绝） */
  remove(id: number) {
    return request({ url: `${ORG_BASE_URL}`, method: "delete", params: { id } });
  },
};

export default OrgAPI;
