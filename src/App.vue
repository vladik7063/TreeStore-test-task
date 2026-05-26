<script setup lang="ts">
import TreeGrid from './components/TreeGrid.vue';
import type { TreeItem } from './utils/TreeStore';

const items: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
];
</script>

<template>
  <main class="app-container">
    <div class="view-mode">Режим: просмотр</div>
    <TreeGrid :items="items" />
  </main>
</template>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  color: #5f6368;
  background: #f5f4f2;
  font-family: Arial, Helvetica, sans-serif;
  font-size: 14px;
}

#app {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.app-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 12px 8px;
}

.view-mode {
  margin-bottom: 12px;
  color: #1a73e8;
  font-size: 14px;
  font-weight: 600;
}

.ag-theme-alpine {
  flex: 1;
  --ag-font-family: Arial, Helvetica, sans-serif;
  --ag-font-size: 14px;
  --ag-background-color: #ffffff;
  --ag-header-background-color: #fbfbfb;
  --ag-header-foreground-color: #666666;
  --ag-foreground-color: #5f6368;
  --ag-row-hover-color: #ffffff;
  --ag-selected-row-background-color: #ffffff;
  --ag-border-color: #d5d5d5;
  --ag-row-border-color: #d5d5d5;
  --ag-header-column-separator-color: #d5d5d5;
  --ag-wrapper-border-radius: 0;
}
</style>
