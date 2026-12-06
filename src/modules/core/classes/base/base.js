import { descriptionMixin, titleMixin } from "./mixins";

// Base classes for task and subtask classes implement their own methods for completion status, since they require additional behavior such as marking all subtasks as complete when a task is marked as complete.

const TaskPrototype = descriptionMixin(titleMixin());

const SubtaskPrototype = titleMixin();

const TasklistPrototype = descriptionMixin(titleMixin());

export { TaskPrototype, SubtaskPrototype, TasklistPrototype };
