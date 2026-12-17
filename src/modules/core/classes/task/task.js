import { TaskPrototype } from "../base/base";

import { getDataTypeOf, validateDataType, validateDataTypeOfArrayValues } from "../../../utils/validateDataType";
import { markAsCode } from "../../../utils/formatCode";
import { generateId } from "../base/generateId";
import { taskManager } from "../taskManager/taskManager";
import { Subtask } from "./subtask";
import { subscribeToTopic } from "../../TopicPubSub";
import { taskMovedTopic } from "../taskManager/topic_taskMoved";
import { isDateValid, resetTimeToZero } from "../../../utils/dateUtils";
import { publishUpdateSubtaskTask } from "./topic_updateSubtaskTask";

const Task = class extends TaskPrototype {
  // Private elements commented out are those inherited from the mixin.

  #id;

  // #title;
  // #description;

  #dueDate;
  #priority;

  #notes;

  #subtasks;

  #isComplete = false;

  // Read-only field whose value is the tasklist to which the task belongs, or `null` if none. The value is internally updated when the tasklist is added or removed from a tasklist.
  #tasklist = null;

  // #isComplete;

  constructor({ title, description, dueDate, priority, notes, subtasks }) {
    super();

    this.#id = generateId();

    // `Object.assign` invokes setters on the target object when overwriting existing properties. This is intentional, to enforce argument validation on instantiation.
    Object.assign(this, { title, description, dueDate, priority, notes, subtasks });

    // `Object.assign` does not perform deep cloning of objects, which is acceptable for this class.

    // Initiate subscriptions of some private methods to relevant PubSub topics.
    this.#initiateSubscriptions();

    // Make class and objects instantiated from it immutable except for changing values of properties.
    Object.seal(this);
  }

  // Makes a call of `Object.prototype.toString.call` on an instance of `Task` return `[Object Task]`. Required for type validation.
  get [Symbol.toStringTag]() {
    return 'Task';
  }

  // Accessors
  // ---------

  // Accessors for ID

  get id() {
    return this.#id;
  }

  // Accessors for due date

  // TODO: Improve date format if needed.

  get dueDate() {
    // Return a deep copy of the `Date` object to prevent mutations.
    return structuredClone(this.#dueDate);
  }

  set dueDate(newDueDate = null) {
    let dueDate = validateDataType(newDueDate, 'dueDate', ['Date', 'String', 'Null']);

    const isDueDateAString = (getDataTypeOf(dueDate) === 'String');

    if (isDueDateAString)
      dueDate = new Date(dueDate);

    const isDueDateValid = isDateValid(dueDate);

    if (!isDueDateValid)
      throw new Error(`Invalid date object or date string.`);

    this.#dueDate = dueDate;

    // Reset the time component of the date, allowing for time-independent date comparisons.
    resetTimeToZero(this.#dueDate);
  }

  get isToday() {
    if (this.#dueDate === null)
      return false;

    const taskDate = this.#dueDate;
    const todayDate = resetTimeToZero(new Date());

    // Comparing two date objects using an equality operator (as `===`) will always return `false` as equality operator returns `true` when two objects being compared have the same reference.
    return (taskDate.getTime() === todayDate.getTime());
  }

  get isOverdue() {
    if (this.#dueDate === null)
      return false;

    const taskDate = this.#dueDate;
    const todayDate = resetTimeToZero(new Date());

    return (taskDate < todayDate);
  }

  // TODO: Create other date-related methods as needed.

  // Accessors for priority

  get priority() {
    return this.#priority;
  }

  set priority(newPriority = null) {
    validateDataType(newPriority, 'priority', ['Number', 'Null']);

    // Validate that `newPriority` represents an integer number.
    if (getDataTypeOf(newPriority) === 'Number' && !Number.isInteger(newPriority))
      throw new TypeError(`priority can only be represented by a ${markAsCode('Number')} representing an integer, or ${markAsCode(null)} if unset.`);

    this.#priority = newPriority;
  }

  // Accessors for notes

  get notes() {
    return this.#notes;
  }

  set notes(newNotes = '') {
    this.#notes = validateDataType(newNotes, 'notes', ['String']);
  }

  // Accessors for subtasks

  get subtasks() {
    // Return a copy of the array to prevent mutation
    return Array.from(this.#subtasks);
  }

  getSubtaskOfIndex(subtaskIndex) {
    if (!Number.isInteger(subtaskIndex))
      throw new TypeError(`Parameter ${markAsCode('subtaskIndex')} must be an integer.`);

    return this.#subtasks.at(subtaskIndex) ?? null;
  }

  set subtasks(newSubtasks = []) {
    validateDataTypeOfArrayValues(newSubtasks, 'subtasks', ['Subtask']);

    this.#subtasks = [];

    newSubtasks.forEach((subtask, subtaskIndex) => {
      const isSubtaskInAnotherTask = (subtask.task !== null && subtask.task !== this);

      if (isSubtaskInAnotherTask)
        throw new Error(`Cannot add ${markAsCode(`subtasks[${subtaskIndex}]`)} of ID ${subtask.id} to task of ID ${this.id} as it is in another task of ID ${subtask.task.id}.`);

      this.#subtasks.push(subtask);
    });

    // The completion status of the task is changed by the new subtasks.

    // Notify subtasks of the change to make each one modify its read-only task property.
    publishUpdateSubtaskTask(this);
  }

  get numberOfSubtasks() {
    return this.#subtasks.length;
  }

  get numberOfCompletedSubtasks() {
    const completedSubtasks = this.#subtasks.filter(subtask => subtask.isComplete);
    const numberOfCompletedSubtasks = completedSubtasks.length;

    return numberOfCompletedSubtasks;
  }

  // Accessors for completion status

  get isComplete() {
    return this.#isComplete;
  }

  set isComplete(isComplete) {
    this.#isComplete = validateDataType(isComplete, 'isComplete', ['Boolean']);

    // Marking a task as complete automatically marks all of its subtasks as complete.
    if (isComplete)
      this.#subtasks.forEach(subtask => subtask.markAsComplete());
  }

  // The following methods call the setter instead of directly mutating the private variable to ensure the associated effects on subtasks occur.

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

  // Accessors for tasklist

  get tasklist() {
    return this.#tasklist;
  }

  // Subscriber methods called using PubSub

  #subscriber_setTasklist(msg, data) {
    const { destinationTasklist } = data;

    this.#tasklist = destinationTasklist;
  }

  // Initiate subscriptions of some private methods to relevant PubSub topics.
  #initiateSubscriptions() {
    subscribeToTopic(this.#subscriber_setTasklist.bind(this), `${taskMovedTopic}.${this.id}`);
  }
  
  // JSON-related methods

  // Used internally by `JSON.stringify()`.
  toJSON() {
    return JSON.stringify({
      // Facilitates identification of type of source object.
      type: 'task',

      id: this.id,

      title: this.title,
      description: this.description,

      dueDate: this.dueDate,
      priority: this.priority,

      notes: this.notes,

      subtasks: this.subtasks,

      isComplete: this.isComplete,

      // If the task is in a tasklist, serialize the tasklist ID, else, serialize `null`.
      tasklist: this.tasklist?.id ?? null,
    });
  }

  static fromJSON(JSONTask) {
    const JSONTaskObject = JSON.parse(JSONTask);

    // Convert plain objects representing class instances to the correct class before construction.
    JSONTaskObject.subtasks = JSONTaskObject.subtasks.map(JSONSubtaskObject => Subtask.fromJSON(JSONSubtaskObject));

    const task = new Task(JSONTaskObject);

    // Private elements are visible in the class scope, not the class instance scope, so a method of a class can access the private elements of any instance of this class.    
    task.#id = JSONTaskObject.id;

    task.isComplete = JSONTaskObject.isComplete;

    // TODO: Remove the tight coupling to the task manager here.
    task.#tasklist = task.tasklist !== null ? taskManager.getTasklist(JSONTaskObject.tasklist) : null;

    return task;
  }
}

export { Task };
