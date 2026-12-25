import { TodoMovePage, todoMoveMetadata } from "../../components/todo-move-page";

// The words, the facts and the date they were read are in lib/todo-move.
export const metadata = todoMoveMetadata("en");

export default function Page() {
  return <TodoMovePage lang="en" />;
}
