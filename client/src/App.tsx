import "./App.css";
import { type TodoItem, type TodoAction } from "./types";
import { useEffect, useReducer, useState } from "react";
import { createClient, type Session } from "@supabase/supabase-js";
import Auth from "./components/auth/Auth";
import AddTodo from "./components/todo/AddTodo";
import Todo from "./components/todo/Todo";
import EditTodoModal from "./components/todo/EditTodoModal";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function todoItemsReducer(todoItems: TodoItem[], action: TodoAction) {
    switch (action.type) {
        case "INIT": {
            return action.payload.allTodos;
        }
        case "ADD_TODO": {
            return [action.payload.todo, ...todoItems];
        }
        case "DELETE_TODO": {
            return todoItems.filter((todo) => todo !== action.payload.todo);
        }
        case "UPDATE_TODO": {
            return todoItems.map((todo) =>
                todo.id === action.payload.todo.id ? action.payload.todo : todo,
            );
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
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
        });

        // Setup session-change callback function
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
        });

        return () => subscription.unsubscribe();
    }, []);

    useEffect(() => {
        if (!session) return;

        supabase
            .from("todos")
            .select()
            .eq("user_id", session.user.id)
            .order("inserted_at", { ascending: false })
            .then(({ data, error }) => {
                if (error) throw error;

                if (!data) return;

                const todos: TodoItem[] = data.map((todo) => ({
                    ...todo,
                    inserted_at: new Date(todo.inserted_at!),
                }));

                dispatch({
                    type: "INIT",
                    payload: { allTodos: todos },
                });
            });
    }, [session]);

    const signOut = async () => {
        const { error } = await supabase.auth.signOut();

        dispatch({
            type: "INIT",
            payload: { allTodos: [] },
        });

        if (error) throw error;
    };

    const handleAdd = async (summary: string) => {
        const { data, error } = await supabase
            .from("todos")
            .insert({ summary, user_id: session?.user.id })
            .select();

        if (error) throw error;

        if (!data) return;

        const todo = {
            ...data[0],
            inserted_at: new Date(data[0].inserted_at!),
        };

        dispatch({ type: "ADD_TODO", payload: { todo: todo } });
    };

    const handleDelete = async (todo: TodoItem) => {
        dispatch({ type: "DELETE_TODO", payload: { todo } });

        const { error } = await supabase
            .from("todos")
            .delete()
            .eq("id", todo.id)
            .eq("user_id", session?.user.id);

        if (error) {
            console.error("Delete failed:", error.message);
            dispatch({ type: "ADD_TODO", payload: { todo: todo } });
        }
    };

    const handleUpdate = async (
        todo: TodoItem,
        summary: string,
        completed: boolean,
    ) => {
        dispatch({
            type: "UPDATE_TODO",
            payload: { todo: { ...todo, completed, summary } },
        });

        const { error } = await supabase
            .from("todos")
            .update({ completed, summary })
            .eq("id", todo.id)
            .eq("user_id", session?.user.id);

        if (error) {
            console.error("Update failed:", error.message);
            dispatch({ type: "UPDATE_TODO", payload: { todo: todo } });
        }
    };

    return session ? (
        <div className="container">
            <AddTodo handleAdd={handleAdd} />
            <hr />
            <EditTodoModal
                open={modalOpen}
                todo={editingTodo}
                modalClose={() => {
                    setModalOpen(false);
                }}
                handleUpdate={handleUpdate}
            />
            {todoItems.length > 0 ? (
                <ul className="todo-list">
                    {todoItems.map((todoItem) => (
                        <Todo
                            todo={todoItem}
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
            ) : (
                <span>no todos...</span>
            )}
            <hr />
            <span onClick={signOut} className="sign-out">
                sign out
            </span>
            <span className="tdl">thanks for using tdl :)</span>
        </div>
    ) : (
        <Auth supabase={supabase} />
    );
}
