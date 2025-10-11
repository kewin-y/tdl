import { useState, type FormEvent } from "react";
import "./AddTodo.css";

type AddTodoProps = {
    handleAdd: (summary: string) => void;
};

export default function AddTodo({ handleAdd }: AddTodoProps) {
    const [summary, setSummary] = useState("");

    const onSubmit = (e: FormEvent) => {
        e.preventDefault();
        try {
            handleAdd(summary);
        } catch (error) {
            if (error instanceof Error) console.error(error.message);
        }
        setSummary("");
    };

    return (
        <form onSubmit={onSubmit} className="add-todo-form">
            <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="add-todo-input"
            />
            <button>add todo</button>
        </form>
    );
}
