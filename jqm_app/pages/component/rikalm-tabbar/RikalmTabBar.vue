<template>
  <div ref="host" class="rikalm-tab-host"></div>
</template>

<script>
import { markRaw } from 'vue'
import { mountRikalmBar } from './rikalm-tabbar.js'
import defaultAvatar from './avatar.png'

export default {
  name: 'RikalmTabBar',
  props: {
    modelValue: {
      type: Number, default: 0,
      validator: i => Number.isInteger(i) && i >= 0 && i < 4
    },
    avatar: { type: String, default: defaultAvatar },
    activeColor: { type: String, default: '#333333' },
    labels: { type: Array, default: () => ['首页', '星球', '商城', '语音', '我的'] },
    speed: { type: Number, default: 1 }
  },
  emits: ['update:modelValue', 'change', 'reselect', 'profile'],
  data() {
    return { motion: null }
  },
  mounted() {
    this.motion = markRaw(mountRikalmBar(this.$refs.host, {
      index: this.modelValue,
      avatar: this.avatar || defaultAvatar,
      labels: this.labels,
      activeColor: this.activeColor,
      onChange: index => {
        this.$emit('update:modelValue', index)
        this.$emit('change', index)
      },
      onReselect: index => this.$emit('reselect', index),
      onProfile: () => this.$emit('profile')
    }))
    this.motion.setRate(this.speed)
  },
  watch: {
    modelValue(i) {
      if (this.motion && this.motion.index !== i) this.motion.setIndex(i)
    },
    avatar(v) { this.motion?.setAvatar(v || defaultAvatar) },
    activeColor(v) { this.motion?.setActiveColor(v) },
    speed(v) { this.motion?.setRate(v) }
  },
  beforeUnmount() {
    this.motion?.destroy()
    this.motion = null
  }
}
</script>

<style scoped>
.rikalm-tab-host { width: 100%; overflow: visible; }
</style>
