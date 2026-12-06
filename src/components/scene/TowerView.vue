<script setup>
import { computed } from 'vue'
import FloorBlock from './FloorBlock.vue'
import { WORLD_WIDTH } from '../../scene/config'

const props = defineProps({
  floors: { type: Array, default: () => [] },
  baseWidth: { type: Number, required: true },
  baseHeight: { type: Number, required: true },
})

const placed = computed(() => {
  let y = props.baseHeight
  return props.floors.map((floor, index) => {
    const item = { key: index, x: floor.x, y, width: floor.width, height: floor.height }
    y += floor.height
    return item
  })
})
</script>

<template>
  <FloorBlock
    variant="base"
    :x="(WORLD_WIDTH - baseWidth) / 2"
    :y="0"
    :width="baseWidth"
    :height="baseHeight"
  />
  <FloorBlock
    v-for="(item, i) in placed"
    :key="item.key"
    :x="item.x"
    :y="item.y"
    :width="item.width"
    :height="item.height"
    :index="i"
    :class="{ 'gs-settle': i === placed.length - 1 }"
  />
</template>
