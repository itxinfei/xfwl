package com.itxinfei.logistics.util;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.itxinfei.logistics.common.utils.Result;
import com.itxinfei.logistics.common.utils.SensitiveMasker;

import java.util.Iterator;
import java.util.Map;
import java.util.Set;

/**
 * BFF 结果字段脱敏工具（CMP-01③/CMP-03④：证件号展示须脱敏）。
 *
 * <p>针对「BFF 直接透传下游 Result、字段为弱类型 JSON」的列表/详情接口
 * （如承运商 page/detail 实体直出），在返回前递归把指定字段打成脱敏形态。
 * 强类型响应（如会员 MemberDTO）请直接在对象上赋值，不必走本工具。</p>
 *
 * <p>明文查看走独立 reveal 端点（单独权限码 + 审计留痕），不在本工具职责内。</p>
 */
public final class ResultFieldMasker {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    private ResultFieldMasker() {
    }

    /**
     * 对 {@code result.data} 内递归出现的指定文本字段做证件号脱敏（原地修改 result）。
     *
     * @param result     待处理结果，data 为 null 时无操作
     * @param fieldNames 需脱敏的字段名（精确匹配 JSON key）
     */
    public static void maskFields(Result result, String... fieldNames) {
        if (result == null || fieldNames == null || fieldNames.length == 0) {
            return;
        }
        Object data = result.get("data");
        if (data == null) {
            return;
        }
        Set<String> fields = Set.of(fieldNames);
        JsonNode root = MAPPER.valueToTree(data);
        walk(root, fields);
        result.put("data", MAPPER.convertValue(root, Object.class));
    }

    private static void walk(JsonNode node, Set<String> fields) {
        if (node == null) {
            return;
        }
        if (node.isObject()) {
            ObjectNode obj = (ObjectNode) node;
            Iterator<Map.Entry<String, JsonNode>> it = obj.fields();
            while (it.hasNext()) {
                Map.Entry<String, JsonNode> entry = it.next();
                if (fields.contains(entry.getKey()) && entry.getValue().isTextual()) {
                    obj.put(entry.getKey(), SensitiveMasker.maskCertNo(entry.getValue().asText()));
                } else {
                    walk(entry.getValue(), fields);
                }
            }
        } else if (node.isArray()) {
            for (JsonNode child : node) {
                walk(child, fields);
            }
        }
    }
}
