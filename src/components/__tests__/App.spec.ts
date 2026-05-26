import { shallowMount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import App from '../../App.vue';

const mountScreen = () => shallowMount(App, {
  global: {
    stubs: {
      TreeGrid: {
        name: 'TreeGrid',
        props: ['items'],
        template: '<section class="tree-grid-stub" />',
      },
    },
  },
});

describe('Экран приложения', () => {
  it('показывает режим просмотра над областью таблицы', () => {
    const wrapper = mountScreen();

    expect(wrapper.find('main.app-container').exists()).toBe(true);
    expect(wrapper.find('.view-mode').text()).toBe('Режим: просмотр');
  });

  it('передает полное демонстрационное дерево в TreeGrid', () => {
    const wrapper = mountScreen();
    const grid = wrapper.findComponent({ name: 'TreeGrid' });
    const items = grid.props('items') as Array<{ id: string | number; parent: string | number | null }>;

    expect(items).toHaveLength(8);
    expect(items[0]).toMatchObject({ id: 1, parent: null, label: 'Айтем 1' });
    expect(items[1]).toMatchObject({ id: '91064cee', parent: 1, label: 'Айтем 2' });
  });

  it('сохраняет иерархию из примера задания', () => {
    const wrapper = mountScreen();
    const items = wrapper.findComponent({ name: 'TreeGrid' }).props('items') as Array<{
      id: string | number;
      parent: string | number | null;
    }>;

    const childrenOfRoot = items.filter((item) => item.parent === 1).map((item) => item.id);
    const childrenOfStringNode = items.filter((item) => item.parent === '91064cee').map((item) => item.id);
    const childrenOfFourthNode = items.filter((item) => item.parent === 4).map((item) => item.id);

    expect(childrenOfRoot).toEqual(['91064cee', 3]);
    expect(childrenOfStringNode).toEqual([4, 5, 6]);
    expect(childrenOfFourthNode).toEqual([7, 8]);
  });

  it('содержит числовые и строковые идентификаторы в демо-данных', () => {
    const wrapper = mountScreen();
    const items = wrapper.findComponent({ name: 'TreeGrid' }).props('items') as Array<{
      id: string | number;
    }>;

    expect(items.some((item) => typeof item.id === 'number')).toBe(true);
    expect(items.some((item) => typeof item.id === 'string')).toBe(true);
  });
});
