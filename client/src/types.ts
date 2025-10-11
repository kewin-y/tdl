export type TodoItem = {
    id: string;
    summary: string;
    completed: boolean;
    inserted_at: Date;
    user_id: string;
};

export type TodoAction =
    | { type: "INIT"; payload: { allTodos: TodoItem[] } }
    | { type: "ADD_TODO"; payload: { todo: TodoItem } }
    | { type: "UPDATE_TODO"; payload: { todo: TodoItem } }
    | { type: "DELETE_TODO"; payload: { todo: TodoItem } };
