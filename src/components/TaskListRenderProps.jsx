import { useState } from "react";
import { useFilter } from "../hooks/useFilter";

export default function TaskListRenderProps({ tasks, children }) {
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("dateAsc");

  const filters = { category, status, sort, tags: [] };
  const filteredTasks = useFilter(tasks, filters);

  const setters = {
    setCategory,
    setStatus,
    setSort,
  };

  return children({ tasks: filteredTasks, filters, setters });
}