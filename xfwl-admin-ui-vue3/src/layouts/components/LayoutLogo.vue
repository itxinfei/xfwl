<template>
  <div class="layout-logo">
    <transition enter-active-class="animate__animated animate__fadeInLeft">
      <router-link :key="+collapse" class="wh-full flex-center" to="/">
        <img v-if="!collapse" :src="logoFull" class="layout-logo__full" alt="心飞物流" />
        <img v-else :src="logoMark" class="layout-logo__mark" alt="心飞物流" />
      </router-link>
    </transition>
  </div>
</template>

<script lang="ts" setup>
import logoMark from "@/assets/images/logo-mark.png";
import logoFull from "@/assets/images/logo-full.png";

defineProps({
  collapse: {
    type: Boolean,
    required: true,
  },
});
</script>

<style lang="scss" scoped>
.layout-logo {
  width: 100%;
  height: $navbar-height;
  background-color: $sidebar-logo-background;

  &__full {
    display: block;
    height: 28px;
    width: auto;
  }

  &__mark {
    display: block;
    width: 28px;
    height: 28px;
  }
}
</style>

<style lang="scss">
.layout-root.layout--top,
.layout-root.layout--mix {
  .layout-logo {
    background-color: transparent !important;
  }
}

.layout-root.is-sidebar-open {
  &.layout--top .layout-header__left .layout-logo,
  &.layout--mix .layout-header__logo .layout-logo {
    width: $sidebar-width;
  }
}

.layout-root.is-sidebar-collapsed {
  &.layout--top .layout-header__left .layout-logo,
  &.layout--mix .layout-header__logo .layout-logo {
    width: $sidebar-width-collapsed;
  }
}
</style>
