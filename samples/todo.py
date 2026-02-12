"""A simple command-line to-do list manager using a JSON file for persistence."""

import json
import sys
from pathlib import Path

TODO_FILE = Path("todos.json")


def load_todos() -> list[dict]:
    if not TODO_FILE.exists():
        return []
    return json.loads(TODO_FILE.read_text())


def save_todos(todos: list[dict]) -> None:
    TODO_FILE.write_text(json.dumps(todos, indent=2))


def add(title: str) -> None:
    todos = load_todos()
    todos.append({"id": len(todos) + 1, "title": title, "done": False})
    save_todos(todos)
    print(f"Added: {title}")


def complete(todo_id: int) -> None:
    todos = load_todos()
    for t in todos:
        if t["id"] == todo_id:
            t["done"] = True
            save_todos(todos)
            print(f"Completed: {t['title']}")
            return
    print(f"Todo #{todo_id} not found")


def show() -> None:
    todos = load_todos()
    if not todos:
        print("No todos yet!")
        return
    for t in todos:
        status = "x" if t["done"] else " "
        print(f"  [{status}] #{t['id']} - {t['title']}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "show"
    if cmd == "add" and len(sys.argv) > 2:
        add(" ".join(sys.argv[2:]))
    elif cmd == "done" and len(sys.argv) > 2:
        complete(int(sys.argv[2]))
    else:
        show()
