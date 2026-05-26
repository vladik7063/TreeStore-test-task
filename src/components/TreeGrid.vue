<template>
  <section class="tree-grid-panel" aria-label="Таблица элементов">
    <div class="ag-theme-alpine tree-grid">
    <ag-grid-vue
        class="tree-grid__table"
      :columnDefs="columnDefs"
      :rowData="rowData"
      :treeData="true"
      :animateRows="true"
      :getDataPath="getDataPath"
      :groupDisplayType="'custom'"
      :theme="'legacy'"
        :suppressDragLeaveHidesColumns="true"
      @grid-ready="onGridReady"
      @row-group-opened="onRowGroupOpened"
    />
  </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { AgGridVue } from 'ag-grid-vue3';
import { AllEnterpriseModule } from 'ag-grid-enterprise';
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community';
import type {
  ColDef,
  GridReadyEvent,
  RowGroupOpenedEvent,
  ValueGetterParams,
} from 'ag-grid-community';

import { TreeStore } from '../utils/TreeStore';
import type { TreeItem } from '../utils/TreeStore';

ModuleRegistry.registerModules([AllCommunityModule, AllEnterpriseModule]);

const props = defineProps<{ items: TreeItem[] }>();
const store = computed(() => new TreeStore(props.items));
const rowData = computed(() => store.value.getAll());

const columnDefs = computed<ColDef<TreeItem>[]>(() => [
  {
    headerName: '№ п\\п',
    valueGetter: (params: ValueGetterParams<TreeItem>) => {
      return params.node?.rowIndex !== null && params.node?.rowIndex !== undefined
        ? params.node.rowIndex + 1
        : null;
    },
    width: 68,
    lockPosition: true,
    suppressMovable: true,
    cellClass: 'tree-grid__index',
  },
  {
    headerName: 'Категория',
    valueGetter: (params: ValueGetterParams<TreeItem>) => {
      if (params.data === undefined) {
        return '';
      }

      return store.value.getChildren(params.data.id).length > 0 ? 'Группа' : 'Элемент';
    },
    width: 255,
    showRowGroup: true,
    cellRenderer: 'agGroupCellRenderer',
    cellRendererParams: {
      suppressCount: true,
    },
  },
  {
    headerName: 'Наименование',
    field: 'label',
    flex: 1,
    cellClass: 'tree-grid__name',
  },
]);

const onRowGroupOpened = (params: RowGroupOpenedEvent<TreeItem>) => {
  params.api.refreshCells({ force: true });
};

const getDataPath = (data: TreeItem): string[] => {
  const parents = store.value.getAllParents(data.id);
  return [...parents.reverse().map((parent) => parent.label), data.label];
};

const onGridReady = (params: GridReadyEvent<TreeItem>) => {
  params.api.sizeColumnsToFit();
  params.api.expandAll();
};
</script>

<style scoped>
.tree-grid-panel {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
}

.tree-grid {
  height: 600px;
  width: 100%;
  overflow: hidden;
  border: 1px solid #d5d5d5;
  border-radius: 0;
}

.tree-grid__table {
  width: 100%;
  height: 100%;
}

:deep(.tree-grid__index) {
  color: #4d4d4d;
  font-variant-numeric: tabular-nums;
}

:deep(.tree-grid__name) {
  font-weight: 600;
}

:deep(.ag-header-cell-label) {
  font-weight: 700;
}

:deep(.ag-row) {
  border-bottom-style: dotted;
}

:deep(.ag-cell) {
  display: flex;
  align-items: center;
}

:deep(.ag-cell-wrapper) {
  align-items: center;
}

:deep(.ag-group-value) {
  font-weight: 700;
}
</style>
