/**
 * API Helper Module
 * Centralized abstraction for all backend API calls
 */

const API_BASE_URL = 'http://localhost:8000';

/**
 * Fetch all todos from the backend
 * @returns {Promise<Array>} Array of todo objects
 * @throws {Error} If the request fails
 */
export async function fetchTodos() {
    try {
        const response = await fetch(`${API_BASE_URL}/todos/`);

        if (!response.ok) {
            throw new Error(`Failed to fetch todos: ${response.statusText}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error in fetchTodos:', error);
        throw new Error('Could not load todos. Please check your connection.');
    }
}

/**
 * Create a new todo item
 * @param {string} description - The todo description
 * @returns {Promise<Object>} The created todo object
 * @throws {Error} If the request fails or description is invalid
 */
export async function createTodo(description) {
    try {
        if (!description || !description.trim()) {
            throw new Error('Description cannot be empty');
        }

        const response = await fetch(`${API_BASE_URL}/todos/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ description: description.trim() }),
        });

        if (!response.ok) {
            throw new Error(`Failed to create todo: ${response.statusText}`);
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error in createTodo:', error);
        throw new Error(error.message || 'Could not create todo. Please try again.');
    }
}
