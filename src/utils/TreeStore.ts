export type TreeItemId = string | number;

export interface TreeItem {
  id: TreeItemId;
  parent: TreeItemId | null;
  label: string;
}

export class TreeStore {
  private readonly itemsById = new Map<TreeItemId, TreeItem>();
  private readonly childrenByParent = new Map<TreeItemId, TreeItem[]>();

  constructor(items: TreeItem[]) {
    for (const item of items) {
      this.addToIndex(item);
    }
  }

  getAll(): TreeItem[] {
    return [...this.itemsById.values()];
  }

  getItem(id: TreeItemId): TreeItem | undefined {
    return this.itemsById.get(id);
  }

  getChildren(id: TreeItemId): TreeItem[] {
    return this.childrenByParent.get(id) ?? [];
  }

  getAllChildren(id: TreeItemId): TreeItem[] {
    const result: TreeItem[] = [];
    const visited = new Set<TreeItemId>();
    const stack = [...this.getChildren(id)].reverse();

    while (stack.length > 0) {
      const item = stack.pop();

      if (!item || visited.has(item.id)) {
        continue;
      }

      visited.add(item.id);
      result.push(item);

      const children = this.getChildren(item.id);
      for (let index = children.length - 1; index >= 0; index -= 1) {
        const child = children[index];

        if (child !== undefined) {
          stack.push(child);
        }
      }
    }

    return result;
  }

  getParent(id: TreeItemId): TreeItem | undefined {
    const item = this.getItem(id);
    return item?.parent === null || item === undefined
      ? undefined
      : this.getItem(item.parent);
  }

  getAllParents(id: TreeItemId): TreeItem[] {
    const parents: TreeItem[] = [];
    const visited = new Set<TreeItemId>();
    let current = this.getItem(id);

    while (current?.parent !== null && current !== undefined) {
      if (visited.has(current.id)) {
        break;
      }

      visited.add(current.id);
      const parent = this.getItem(current.parent);

      if (parent === undefined) {
        break;
      }

      parents.push(parent);
      current = parent;
    }

    return parents;
  }

  addItem(item: TreeItem): void {
    if (this.itemsById.has(item.id)) {
      return;
    }

    this.addToIndex(item);
  }

  removeItem(id: TreeItemId): void {
    const item = this.getItem(id);

    if (item === undefined) {
      return;
    }

    this.unlinkFromParent(item);

    for (const child of this.getAllChildren(id)) {
      this.itemsById.delete(child.id);
      this.childrenByParent.delete(child.id);
    }

    this.itemsById.delete(id);
    this.childrenByParent.delete(id);
  }

  updateItem(item: TreeItem): void {
    const previous = this.getItem(item.id);

    if (previous === undefined) {
      return;
    }

    if (previous.parent !== item.parent) {
      this.unlinkFromParent(previous);
      this.linkToParent(item);
    } else if (item.parent !== null) {
      this.replaceChildReference(item.parent, item);
    }

    this.itemsById.set(item.id, item);
  }

  private addToIndex(item: TreeItem): void {
    if (this.itemsById.has(item.id)) {
      return;
    }

    this.itemsById.set(item.id, item);
    this.linkToParent(item);
  }

  private linkToParent(item: TreeItem): void {
    if (item.parent === null) {
      return;
    }

    const children = this.childrenByParent.get(item.parent);

    if (children === undefined) {
      this.childrenByParent.set(item.parent, [item]);
      return;
    }

    children.push(item);
  }

  private unlinkFromParent(item: TreeItem): void {
    if (item.parent === null) {
      return;
    }

    const siblings = this.childrenByParent.get(item.parent);

    if (siblings === undefined) {
      return;
    }

    this.childrenByParent.set(
      item.parent,
      siblings.filter((sibling) => sibling.id !== item.id),
    );
  }

  private replaceChildReference(parentId: TreeItemId, item: TreeItem): void {
    const siblings = this.childrenByParent.get(parentId);

    if (siblings === undefined) {
      return;
    }

    const index = siblings.findIndex((sibling) => sibling.id === item.id);

    if (index !== -1) {
      siblings[index] = item;
    }
  }
}
