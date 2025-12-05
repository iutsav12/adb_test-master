import { useState, useEffect } from 'react';
import './App.css';
import { fetchTodos, createTodo } from './api';


export function App() {
  // State management using hooks
  const [todos, setTodos] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  /**
   * Fetch todos from backend on component mount
   * useEffect with empty dependency array runs once on mount
   */
  useEffect(() => {
    loadTodos();
  }, []);

  /**
   * Load todos from the backend API
   * Reusable function for initial load and refresh after POST
   */
  const loadTodos = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchTodos();
      setTodos(data);
    } catch (err) {
      setError(err.message);
      console.error('Failed to load todos:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle form submission
   * Prevents default, calls API, refreshes list, clears input
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate input
    if (!inputValue.trim()) {
      setError('Please enter a todo description');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Create todo via API
      await createTodo(inputValue);

      // Clear input field
      setInputValue('');

      // Refresh the todo list
      await loadTodos();
    } catch (err) {
      setError(err.message);
      console.error('Failed to create todo:', err);
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Handle input field changes
   * Controlled component pattern
   */
  const handleInputChange = (e) => {
    setInputValue(e.target.value);
    // Clear error when user starts typing
    if (error) setError(null);
  };

  return (
    <div className="App">
      {/* Todo List Section */}
      <div>
        <h1>List of TODOs</h1>

        {/* Loading State */}
        {loading && <p style={{ color: '#666' }}>Loading todos...</p>}

        {/* Error State */}
        {error && !loading && (
          <p style={{ color: '#d32f2f', fontWeight: 'bold' }}>
            Error: {error}
          </p>
        )}

        {/* Empty State */}
        {!loading && !error && todos.length === 0 && (
          <p style={{ color: '#666', fontStyle: 'italic' }}>
            No todos yet. Add one below!
          </p>
        )}

        {/* Todo List */}
        {!loading && todos.length > 0 && (
          <ul style={{ listStyle: 'disc', paddingLeft: '20px', textAlign: 'left', maxWidth: '400px', margin: '20px auto' }}>
            {todos.map((todo) => (
              <li key={todo.id}>
                {todo.description}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Create Todo Form */}
      <div style={{ marginTop: '40px' }}>
        <h1>Create a ToDo</h1>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="todo">ToDo: </label>
            <input
              id="todo"
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              disabled={submitting}
              placeholder="Enter todo description"
              style={{
                padding: '5px 10px',
                minWidth: '250px',
                opacity: submitting ? 0.6 : 1
              }}
            />
          </div>
          <div style={{ marginTop: '5px' }}>
            <button
              type="submit"
              disabled={submitting || !inputValue.trim()}
              style={{
                padding: '8px 16px',
                cursor: submitting || !inputValue.trim() ? 'not-allowed' : 'pointer',
                opacity: submitting || !inputValue.trim() ? 0.6 : 1
              }}
            >
              {submitting ? 'Adding...' : 'Add ToDo!'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;
