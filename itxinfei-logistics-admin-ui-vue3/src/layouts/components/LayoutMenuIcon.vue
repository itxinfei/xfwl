<template>
  <!-- Element Plus 图标：el-icon-xxx（先校验图标确实存在于 @element-plus/icons-vue） -->
  <el-icon v-if="isElementIcon" class="layout-menu-icon layout-menu-icon--element menu-icon">
    <component :is="elementIconName" />
  </el-icon>
  <!-- 空图标 / 名字写错的 el-icon / 无法识别的自定义名：一律回退默认图标，不出现空白方块 -->
  <el-icon v-else-if="!isSvgIcon" class="layout-menu-icon layout-menu-icon--element menu-icon">
    <Document />
  </el-icon>
  <!-- 自定义 SVG 图标 -->
  <div v-else :class="['layout-menu-icon', 'layout-menu-icon--svg', 'menu-icon', svgIconClass]" />
</template>

<script setup lang="ts">
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import { Document } from "@element-plus/icons-vue";

const props = withDefaults(
  defineProps<{
    icon?: string;
  }>(),
  {
    icon: "",
  }
);

const isElementIcon = computed(() => {
  if (!(props.icon || "").startsWith("el-icon")) return false;
  const name = (props.icon || "").replace("el-icon-", "");
  return Object.prototype.hasOwnProperty.call(ElementPlusIconsVue, name);
});
const elementIconName = computed(() => (props.icon || "").replace("el-icon-", ""));
const isSvgIcon = computed(() => Boolean(props.icon) && !(props.icon || "").startsWith("el-icon"));
const svgIconClass = computed(() => `i-svg:${props.icon || "menu"}`);
</script>
