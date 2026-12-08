import { validateDataType } from "../../../utils/validateDataType";
import { subscribeToTopic } from "../../TopicPubSub";
import { SubtaskPrototype } from "../base/base";
import { generateId } from "../base/generateId";
import { updateSubtaskTaskTopic } from "./topic_updateSubtaskTask";

const Subtask = class extends SubtaskPrototype {
  // Private elements commented out are those inherited from `SubtaskPrototype`.

  #id;

  // #title;

  #isComplete = false;

  // Read-only field whose value is the task to which the subtask belongs, or `null` if none. The value is internally updated when the subtask is added to or removed from a task.
  #task = null;

  constructor({ title }) {
    super();

    this.#id = generateId();

    // `Object.assign` invokes setters on the target object when overwriting existing properties. This is intentional, to enforce argument validation on instantiation.
    Object.assign(this, { title });

    // `Object.assign` does not perform deep cloning of objects, which is acceptable for this class.

    // Initiate subscriptions of some private methods to relevant PubSub topics.
    this.#initiateSubscriptions();

    // Make class and objects instantiated from it immutable except for changing values of writable properties.
    Object.seal(this);
  }

  // Makes a call of `Object.prototype.toString.call` on an instance of `Subtask` return `[Object Subtask]`. Required for type validation.
  get [Symbol.toStringTag]() {
    return 'Subtask';
  }

  // Accessors
  // ---------

  // Accessors for ID

  get id() {
    return this.#id;
  }

  // Accessors for completion status

  get isComplete() {
    return this.#isComplete;
  }

  set isComplete(isComplete) {
    this.#isComplete = validateDataType(isComplete, 'isComplete', ['Boolean']);

    // Marking a subtask as incomplete marks its task as incomplete
    if (this.#task !== null && !isComplete)
      this.#task.markAsIncomplete();
  }

  // The following methods call the setter instead of directly mutating the private variable to ensure the associated effects on tasks occur.

  markAsComplete() {
    this.isComplete = true;
  }

  markAsIncomplete() {
    this.isComplete = false;
  }

  toggleCompletionStatus() {
    this.isComplete = !this.#isComplete;

    return this.#isComplete;
  }

  // Accessors for task

  get task() {
    return this.#task;
  }

  // Automatically sets the value of the read-only `task` field when the setter for its subtasks field is called.
  #subscriber_setTask(msg, newTask) {
    // The setter for subtasks in a task object publishes the topic to which this method is subscribed, with the published data being the task object itself. There are two conditions handled below.

    const isSubtaskInATask = (this.#task !== null);

    // (A) If this subtask is already associated with a task different from the task published, do nothing, since directly moving subtasks across tasks is not allowed.
    
    if (isSubtaskInATask && this.#task !== newTask)
      return;

    // (B) If this subtask is associated with the same task published, or not associated with a task at all, check if the subtask is included in the array of subtasks of the published task, and associate/dissociate the subtask from the task accordingly.
    
    const isSubtaskInNewTask = newTask.subtasks.includes(this);

    this.#task = isSubtaskInNewTask ? newTask : null;

    // Calling the setter of the completion status field of the subtask with the same value of the field to enforce changing the completion status of the new task according to the new subtasks array.
    if (this.#task !== null)
      this.isComplete = this.#isComplete;
  }

  #initiateSubscriptions() {
    subscribeToTopic(this.#subscriber_setTask.bind(this), updateSubtaskTaskTopic);
  }

  // JSON-related methods

  // Used internally by `JSON.stringify()`.
  toJSON() {
    return JSON.stringify({
      type: 'subtask',

      id: this.id,

      title: this.title,

      isComplete: this.isComplete,
    });
  }

  static fromJSON(JSONSubtask) {
    const JSONSubtaskObject = JSON.parse(JSONSubtask);

    const subtask = new Subtask(JSONSubtaskObject);

    // Private elements are visible in the class scope, not the class instance scope, so a method of a class can access the private elements of any instance of this class.    
    subtask.#id = JSONSubtaskObject.id;

    subtask.isComplete = JSONSubtaskObject.isComplete;

    return subtask;
  }
}

export { Subtask };
