import { useState, useEffect } from 'react'
import TodoForm from './components/TodoForm'
import TodoList from './components/TodoList'
import './App.css'

const STORAGE_KEY = 'todo-diary-data'

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const weekDays = ['日', '一', '二', '三', '四', '五', '六']
  const weekDay = weekDays[d.getDay()]
  return `${year}年${month}月${day}日 星期${weekDay}`
}

function getDateKey(timestamp) {
  const d = new Date(timestamp)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function groupByDate(todos) {
  const groups = {}
  for (const todo of todos) {
    const key = getDateKey(todo.createdAt)
    if (!groups[key]) groups[key] = []
    groups[key].push(todo)
  }
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]))
}

function App() {
  const [todos, setTodos] = useState(loadTodos)

  useEffect(() => {
    saveTodos(todos)
  }, [todos])

  const addTodo = (text) => {
    const newTodo = {
      id: Date.now().toString(),
      text,
      completed: false,
      createdAt: Date.now(),
    }
    setTodos((prev) => [newTodo, ...prev])
  }

  const toggleTodo = (id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }

  const groups = groupByDate(todos)

  return (
    <div className="app">
      <header className="app-header">
        <h1>待办日记</h1>
        <p className="subtitle">记录每日学习任务</p>
      </header>

      <TodoForm onAdd={addTodo} />

      <main className="app-main">
        {todos.length === 0 ? (
          <p className="empty-hint">暂无待办事项，开始添加吧</p>
        ) : (
          groups.map(([date, items]) => (
            <section key={date} className="date-group">
              <h2 className="date-heading">{formatDate(date)}</h2>
              <TodoList
                todos={items}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
              />
            </section>
          ))
        )}
      </main>
    </div>
  )
}

export default App
