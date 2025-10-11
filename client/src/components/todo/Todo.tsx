import { type TodoItem } from "../../types";
import { BsTrash3Fill, BsPencilSquare } from "react-icons/bs";
import "./Todo.css";

type TodoProps = {
    todo: TodoItem;
    handleDelete: (todo: TodoItem) => void;
    handleUpdate: (
        todo: TodoItem,
        summary: string,
        completed: boolean,
    ) => void;
    onEdit: () => void;
};

export default function Todo({
    todo,
    handleDelete,
    handleUpdate,
    onEdit,
}: TodoProps) {
    return (
        <li className="todo">
            <label className="form-control">
                <input
                    type="checkbox"
                    checked={todo.completed}
                    id={`todo-${todo.id}`}
                    onChange={(e) =>
                        handleUpdate(
                            todo,
                            todo.summary,
                            e.target.checked,
                        )
                    }
                />
                <span>{todo.summary}</span>
            </label>
            <button onClick={onEdit} className="edit">
                <BsPencilSquare />
            </button>
            <button onClick={() => handleDelete(todo)} className="delete">
                <BsTrash3Fill />
            </button>
        </li>
    );
}
