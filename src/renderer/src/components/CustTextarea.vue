<script setup>
defineProps({
  modelValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="cust-textarea">
    <el-input
      :modelValue="modelValue"
      @update:modelValue="emit('update:modelValue', $event)"
      v-bind="$attrs"
    />
  </div>
</template>

<style scoped lang="scss">
.cust-textarea {
  :deep(.el-textarea__inner) {
    overflow: auto;
  }
}
</style>
