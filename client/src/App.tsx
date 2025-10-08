import "./App.css";
import { type TodoItem } from "./types";
import { useEffect, useReducer, useState } from "react";
import { createClient, type Session } from "@supabase/supabase-js";
import Auth from "./components/auth/Auth";
import AddTodo from "./components/todo/AddTodo";
import Todo from "./components/todo/Todo";
import EditTodoModal from "./components/todo/EditTodoModal";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

type TodoAction =
    | { type: 'INIT'; payload: { allTodos: TodoItem[] } }
    | { type: 'ADD_TODO'; payload: { todo: TodoItem } }
    | { type: 'UPDATE_TODO'; payload: { todo: TodoItem } }
    | { type: 'DELETE_TODO'; payload: { id: number } };

function todoItemsReducer(todoItems: TodoItem[], action: TodoAction) {
    switch (action.type) {
        case "INIT": {
            return action.payload.allTodos;
        }
        case "ADD_TODO": {
            return [...todoItems, action.payload.todo];
        }
        case "DELETE_TODO": {
            return todoItems.filter(todo => todo.id !== action.payload.id)
        }
        case "UPDATE_TODO": {
            return todoItems.map(todo => todo.id === action.payload.todo.id ? action.payload.todo : todo);
        }
        default:
            return [...todoItems];
    }
}

export default function App() {
    const [session, setSession] = useState<Session | null>(null);

    const [todoItems, dispatch] = useReducer(todoItemsReducer, []);
    const [editingTodo, setEditingTodo] = useState<TodoItem>();
    const [modalOpen, setModalOpen] = useState(false);

    useEffect(() => {
        // Get session
        supabase.auth.getSession().then(({ data: { session } }) => { setSession(session) });

        // Setup session change callback function
        const { data: { subscription }, } = supabase.auth.onAuthStateChange((_event, session) => { setSession(session) })

        return () => subscription.unsubscribe();
    }, [])

    useEffect(() => {
        if (!session) return;

        fetch("http://localhost:5000/todos").then(response => {
            if (!response.ok) {
                throw new Error(`Reponse status: ${response.status}`)
            }
            return response.json();
        }).then(data => dispatch({
            type: "INIT",
            payload: { allTodos: data }
        })).catch(error => {
            if (error instanceof Error) {
                console.log(error.message)
            }
        });
    }, [session]);

    const signOut = async () => {
        const { _error } = await supabase.auth.signOut();
    }

    const handleAdd = (todo: TodoItem) => {
        dispatch({ type: "ADD_TODO", payload: { todo: todo } });
    };

    const handleDelete = (id: number) => {
        dispatch({ type: "DELETE_TODO", payload: { id: id } })
    };

    const handleUpdate = async (todo: TodoItem) => {
        const { id, ...body } = todo;

        try {
            const response = await fetch(`http://localhost:5000/todos/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(body)
            });
            if (!response.ok) {
                throw new Error(`Reponse status: ${response.status}`)
            }

            dispatch({ type: "UPDATE_TODO", payload: { todo: todo } });
        } catch (error: unknown) {
            if (error instanceof Error) {
                console.log(error.message);
            }
        }

    }

    return session ? <div className="container">
        <AddTodo handleAdd={handleAdd} />
        <hr />
        <EditTodoModal
            open={modalOpen}
            todo={editingTodo}
            modalClose={() => { setModalOpen(false) }}
            handleUpdate={handleUpdate}
        />
        <ul className="todo-list">
            {todoItems.map((todoItem) => (
                <Todo
                    todoItem={todoItem}
                    handleDelete={handleDelete}
                    handleUpdate={handleUpdate}
                    onEdit={() => {
                        setEditingTodo(todoItem);
                        setModalOpen(true);
                    }}
                    key={todoItem.id}
                />
            ))}
        </ul>
        <hr />
        <button onClick={signOut} className="sign-out">sign out</button>
    </div> : <Auth supabase={supabase} />;
}
