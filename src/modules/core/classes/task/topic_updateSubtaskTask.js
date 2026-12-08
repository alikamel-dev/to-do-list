import { validateDataType } from "../../../utils/validateDataType";
import { publishTopic } from "../../TopicPubSub";

// Functions generate a topic with its message and data, publish it, and return the published data.

// Topic published by the setter for subtasks in a task object with the task object itself as the data, where subtasks change their read-only task field accordingly (see subscriber method in the subtask class for more details).

// WHile the function is intended to be called with the containing object as its data, it is not implemented as an instance method of the task class as the constant for the topic name will have to be implemented as a public static property of the task class or remain here alone in this module.

const updateSubtaskTaskTopic = 'updateSubtaskTask';

const publishUpdateSubtaskTask = (task) => {
  validateDataType(task, 'task', ['Task']);

  publishTopic(updateSubtaskTaskTopic, task);

  return task;
}

export { updateSubtaskTaskTopic, publishUpdateSubtaskTask };
