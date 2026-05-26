import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import TreeGrid from '../TreeGrid.vue';
import type { TreeItem } from '../../utils/TreeStore';

type GridTestVm = {
  columnDefs: Array<{
    headerName?: string;
    field?: string;
    valueGetter?: (params: unknown) => unknown;
  }>;
  rowData: TreeItem[];
  getDataPath: (item: TreeItem) => string[];
  onGridReady: (...args: unknown[]) => void;
  onRowGroupOpened: (...args: unknown[]) => void;
};

const gridStub = {
  name: 'AgGridVue',
  props: [
    'columnDefs',
    'rowData',
    'treeData',
    'animateRows',
    'getDataPath',
    'groupDisplayType',
    'theme',
    'suppressDragLeaveHidesColumns',
  ],
  template: '<div class="ag-grid-vue-stub" />',
};

const sampleItems: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
];

const renderGrid = (items = sampleItems) => mount(TreeGrid, {
  props: { items },
  global: {
    components: {
      'ag-grid-vue': gridStub,
    },
  },
});

const vmOf = (items = sampleItems) => renderGrid(items).vm as unknown as GridTestVm;

describe('Контракт TreeGrid', () => {
  it('монтирует AgGrid внутри оболочки таблицы', () => {
    const wrapper = renderGrid();

    expect(wrapper.find('.tree-grid-panel').exists()).toBe(true);
    expect(wrapper.find('.ag-theme-alpine.tree-grid').exists()).toBe(true);
    expect(wrapper.findComponent({ name: 'AgGridVue' }).exists()).toBe(true);
  });

  it('включает древовидный режим AgGrid из задания', () => {
    const grid = renderGrid().findComponent({ name: 'AgGridVue' });

    expect(grid.props()).toMatchObject({
      treeData: true,
      animateRows: true,
      groupDisplayType: 'custom',
      theme: 'legacy',
      suppressDragLeaveHidesColumns: true,
    });
  });

  it('использует только видимые колонки из макета', () => {
    const columns = vmOf().columnDefs;

    expect(columns.map((column) => column.headerName)).toEqual([
      '№ п\\п',
      'Категория',
      'Наименование',
    ]);
    expect(columns[2]?.field).toBe('label');
  });

  it('передает в AgGrid порядок строк из TreeStore', () => {
    const wrapper = renderGrid();
    const vm = wrapper.vm as unknown as GridTestVm;

    expect(wrapper.findComponent({ name: 'AgGridVue' }).props('rowData')).toEqual(sampleItems);
    expect(vm.rowData.map((item) => item.id)).toEqual([1, '91064cee', 3, 4, 5]);
  });

  it('перестраивает строки при замене входной коллекции', async () => {
    const wrapper = renderGrid();

    await wrapper.setProps({
      items: [{ id: 'root', parent: null, label: 'Новый корень' }],
    });

    expect((wrapper.vm as unknown as GridTestVm).rowData).toEqual([
      { id: 'root', parent: null, label: 'Новый корень' },
    ]);
  });

  it.each([
    [{ id: 1, parent: null, label: 'Айтем 1' }, 'Группа'],
    [{ id: 5, parent: '91064cee', label: 'Айтем 5' }, 'Элемент'],
  ])('вычисляет категорию строки для %s', (data, expected) => {
    const categoryColumn = vmOf().columnDefs[1];

    expect(categoryColumn?.valueGetter?.({ data })).toBe(expected);
  });

  it.each([
    [{ id: 4, parent: '91064cee', label: 'Айтем 4' }, ['Айтем 1', 'Айтем 2', 'Айтем 4']],
    [{ id: 1, parent: null, label: 'Айтем 1' }, ['Айтем 1']],
  ])('строит путь дерева для набора %#', (item, expectedPath) => {
    expect(vmOf().getDataPath(item)).toEqual(expectedPath);
  });

  it.each([
    [{ node: { rowIndex: 0 } }, 1],
    [{ node: { rowIndex: 7 } }, 8],
    [{ node: { rowIndex: null } }, null],
  ])('формирует порядковый номер для набора %#', (params, expectedNumber) => {
    const indexColumn = vmOf().columnDefs[0];

    expect(indexColumn?.valueGetter?.(params)).toBe(expectedNumber);
  });

  it('отдает обработчики событий, которые используются в шаблоне', () => {
    const viewModel = vmOf();

    expect(typeof viewModel.onGridReady).toBe('function');
    expect(typeof viewModel.onRowGroupOpened).toBe('function');
  });
});
