/**
 * A generic stack data structure with min-tracking in O(1) time.
 * Each element on the internal stack stores the value and the
 * current minimum at that point.
 */

interface StackEntry<T> {
  value: T;
  min: T;
}

class MinStack<T> {
  private items: StackEntry<T>[] = [];

  push(value: T): void {
    const currentMin =
      this.items.length === 0
        ? value
        : value < this.peek().min
          ? value
          : this.peek().min;

    this.items.push({ value, min: currentMin });
  }

  pop(): T {
    if (this.items.length === 0) {
      throw new Error("Stack underflow");
    }
    return this.items.pop()!.value;
  }

  peek(): StackEntry<T> {
    if (this.items.length === 0) {
      throw new Error("Stack is empty");
    }
    return this.items[this.items.length - 1];
  }

  getMin(): T {
    return this.peek().min;
  }

  get size(): number {
    return this.items.length;
  }
}

// --- demo ---
const s = new MinStack<number>();
[5, 3, 7, 2, 8].forEach((n) => s.push(n));

console.log(`Size : ${s.size}`);
console.log(`Min  : ${s.getMin()}`);
console.log(`Pop  : ${s.pop()}`);
console.log(`Min  : ${s.getMin()}`);
