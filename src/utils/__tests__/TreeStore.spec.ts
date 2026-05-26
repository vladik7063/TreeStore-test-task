import { describe, expect, it } from 'vitest';
import { TreeStore } from '../TreeStore';
import type { TreeItem } from '../TreeStore';

const sourceItems: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
];

const createStore = (items = sourceItems) => new TreeStore([...items]);
const ids = (items: TreeItem[]) => items.map((item) => item.id);

describe('Индексация TreeStore', () => {
  it('хранит по одной записи на id и сохраняет порядок уникальных элементов', () => {
    const store = createStore([
      ...sourceItems,
      { id: 1, parent: null, label: 'Дубликат' },
    ]);

    expect(ids(store.getAll())).toEqual([1, '91064cee', 3, 4, 5, 6, 7, 8]);
    expect(store.getItem(1)?.label).toBe('Айтем 1');
  });

  it.each([
    [4, 'Айтем 4'],
    ['91064cee', 'Айтем 2'],
    [999, undefined],
    ['missing', undefined],
  ])('находит элемент по id %s', (id, expectedLabel) => {
    expect(createStore().getItem(id as string | number)?.label).toBe(expectedLabel);
  });

  it('возвращает отдельный массив из getAll', () => {
    const store = createStore();
    const all = store.getAll();

    all.push({ id: 'external', parent: null, label: 'Внешний элемент' });

    expect(store.getAll()).toHaveLength(8);
  });
});

describe('Чтение данных из TreeStore', () => {
  it.each([
    [1, ['91064cee', 3]],
    ['91064cee', [4, 5, 6]],
    [4, [7, 8]],
    [8, []],
    ['unknown', []],
  ])('возвращает прямых потомков для родителя %s', (parentId, expectedIds) => {
    expect(ids(createStore().getChildren(parentId as string | number))).toEqual(expectedIds);
  });

  it('обходит всю ветку потомков в глубину', () => {
    const store = createStore();

    expect(ids(store.getAllChildren(1))).toEqual(['91064cee', 4, 7, 8, 5, 6, 3]);
    expect(ids(store.getAllChildren('91064cee'))).toEqual([4, 7, 8, 5, 6]);
  });

  it.each([
    [7, [4, '91064cee', 1]],
    [8, [4, '91064cee', 1]],
    [3, [1]],
    [1, []],
    ['no-node', []],
  ])('строит цепочку родителей для id %s', (itemId, expectedParents) => {
    expect(ids(createStore().getAllParents(itemId as string | number))).toEqual(expectedParents);
  });

  it.each([
    [4, '91064cee'],
    [7, 4],
    [1, undefined],
    ['absent', undefined],
  ])('возвращает ближайшего родителя для id %s', (itemId, expectedParentId) => {
    expect(createStore().getParent(itemId as string | number)?.id).toBe(expectedParentId);
  });

  it('индексирует элементы-сироты по указанному parent', () => {
    const store = createStore([
      { id: 1, parent: 999, label: 'Сирота' },
      { id: 2, parent: 1, label: 'Потомок сироты' },
    ]);

    expect(ids(store.getChildren(999))).toEqual([1]);
    expect(ids(store.getChildren(1))).toEqual([2]);
  });
});

describe('Изменение данных в TreeStore', () => {
  it('добавляет новый элемент ветки и связывает его с индексом родителя', () => {
    const store = createStore();
    const item = { id: 9, parent: 6, label: 'Айтем 9' };

    store.addItem(item);

    expect(store.getItem(9)).toEqual(item);
    expect(ids(store.getChildren(6))).toEqual([9]);
  });

  it('позволяет добавить еще один корневой элемент', () => {
    const store = createStore();

    store.addItem({ id: 'second-root', parent: null, label: 'Еще один корень' });

    expect(store.getAll().filter((item) => item.parent === null)).toHaveLength(2);
  });

  it('игнорирует addItem, если id уже занят', () => {
    const store = createStore();

    store.addItem({ id: 1, parent: null, label: 'Новый текст' });

    expect(store.getAll()).toHaveLength(8);
    expect(store.getItem(1)?.label).toBe('Айтем 1');
  });

  it('обновляет данные элемента без устаревшей ссылки в детях', () => {
    const store = createStore();
    const item = { id: 4, parent: '91064cee', label: 'Переименованный айтем' };

    store.updateItem(item);

    expect(store.getItem(4)).toEqual(item);
    expect(store.getChildren('91064cee').find((child) => child.id === 4)).toEqual(item);
  });

  it('переносит элемент к другому родителю и обновляет оба списка детей', () => {
    const store = createStore();
    const item = { id: 4, parent: 3, label: 'Перенесенный айтем' };

    store.updateItem(item);

    expect(ids(store.getChildren('91064cee'))).toEqual([5, 6]);
    expect(ids(store.getChildren(3))).toEqual([4]);
  });

  it('не создает новую запись при updateItem для неизвестного id', () => {
    const store = createStore();

    store.updateItem({ id: 'ghost', parent: null, label: 'Нет такого' });

    expect(store.getItem('ghost')).toBeUndefined();
    expect(store.getAll()).toHaveLength(8);
  });

  it('удаляет листовой элемент из обоих индексов', () => {
    const store = createStore();

    store.removeItem(8);

    expect(store.getItem(8)).toBeUndefined();
    expect(ids(store.getChildren(4))).toEqual([7]);
  });

  it('удаляет все поддерево при удалении группового элемента', () => {
    const store = createStore();

    store.removeItem('91064cee');

    expect(ids(store.getAll())).toEqual([1, 3]);
    expect(ids(store.getChildren(1))).toEqual([3]);
  });

  it('считает повторное или отсутствующее удаление безопасной операцией', () => {
    const store = createStore();

    expect(() => store.removeItem('missing')).not.toThrow();
    store.removeItem(8);
    expect(() => store.removeItem(8)).not.toThrow();

    expect(ids(store.getAll())).toEqual([1, '91064cee', 3, 4, 5, 6, 7]);
  });
});

describe('Защитные сценарии TreeStore', () => {
  it('обрабатывает пустой входной массив', () => {
    const store = createStore([]);

    expect(store.getAll()).toEqual([]);
    expect(store.getChildren(1)).toEqual([]);
    expect(store.getAllChildren(1)).toEqual([]);
  });

  it('не падает на null и undefined в рантайме', () => {
    const store = createStore();

    expect(store.getItem(null as never)).toBeUndefined();
    expect(store.getChildren(undefined as never)).toEqual([]);
    expect(store.getAllParents(null as never)).toEqual([]);
    expect(() => store.removeItem(undefined as never)).not.toThrow();
  });

  it('останавливает обход, если во входном графе есть цикл', () => {
    const store = createStore([
      { id: 1, parent: 3, label: 'Один' },
      { id: 2, parent: 1, label: 'Два' },
      { id: 3, parent: 2, label: 'Три' },
    ]);

    expect(ids(store.getAllChildren(1))).toEqual([2, 3, 1]);
    expect(ids(store.getAllParents(1))).toEqual([3, 2, 1]);
  });
});
