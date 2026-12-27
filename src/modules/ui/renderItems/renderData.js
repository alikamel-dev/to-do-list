import { taskManager } from "../../core/classes/taskManager/taskManager";
import { markAsCode } from "../../utils/formatCode";
import { getDataTypeOf } from "../../utils/validateDataType"
import { getCloneOfTemplateContent } from "./getCloneOfTemplate";
import { formatDate } from "date-fns";
import { getPriorityOfValue, getCurrentColorOfPriority } from "../priorities";
import { toggleCSSClass, toggleHTMLElement } from "../../utils/uiUtils/toggleCSSClass";

// Validation function

const validateHTMLElementHasDataAttribute = (HTMLElement, dataAttributeType) => {
  const HTMLElementDataAttributeValue = HTMLElement.dataset[dataAttributeType];

  if (!HTMLElementDataAttributeValue)
    throw new TypeError(`Cannot get data represented by the HTML element node passed as it does not have a ${markAsCode(`data-${dataAttributeType}`)} attribute.`);

  return HTMLElementDataAttributeValue;
}

// Main module logic

const dataTypeLookup = Object.freeze({
  task: (id) => taskManager.getTask(id),
  tasklist: (id) => taskManager.getTasklist(id),
});

const getDataRepresentedByHTMLElement = (HTMLElement) => {
  const HTMLElementDataType = validateHTMLElementHasDataAttribute(HTMLElement, 'type');
  const HTMLElementDataID = validateHTMLElementHasDataAttribute(HTMLElement, 'id');

  const data = dataTypeLookup[HTMLElementDataType](HTMLElementDataID);

  return data;
}

const populateHTMLElement = (HTMLElement) => {
  const data = getDataRepresentedByHTMLElement(HTMLElement);
  const dataElementFields = Array.from(HTMLElement.querySelectorAll('[data-type]'));

  dataElementFields.forEach(field => {
    const fieldDataType = field.dataset.type;

    // Fields of data types that accept boolean values

    if (field.getAttribute('type') === 'checkbox') {
      field.checked = data[fieldDataType];

      return;
    }

    if (fieldDataType === 'hasNotes') {
      toggleHTMLElement(field, data.notes !== '');

      return;
    }

    // TODO: Move date formats and/or date formatting logic to a separate module, if more appropriate.

    if (fieldDataType === 'dueDate') {
      const dueDate = data.dueDate;

      if (dueDate === null) {
        field.parentElement.ariaLabel = 'No due date set';

        return;
      }

      const ariaLabelDateFormat = 'd MMMM yyyy';

      if (data.isToday) {
        field.textContent = field.parentElement.ariaLabel = 'Today';
        field.parentElement.ariaLabel += ` ${formatDate(dueDate, ariaLabelDateFormat)}`;
      } else {
        const dueDateYear = dueDate.getFullYear();
        const currentYear = new Date().getFullYear();

        let dateFormat = 'MMM d';
        if (dueDateYear !== currentYear)
          dateFormat += (' ' + 'yyyy');
        
        field.textContent = formatDate(dueDate, dateFormat);
        field.parentElement.ariaLabel = formatDate(dueDate, ariaLabelDateFormat);
      }

      field.setAttribute('datetime', formatDate(dueDate, 'yyyy-MM-dd'));

      return;
    }

    if (fieldDataType === 'priority') {
      const priorityValue = data.priority;
      const priority = getPriorityOfValue(priorityValue);

      field.dataset.value = priorityValue;

      const priorityColorContainer = field.querySelector('.priority-color');

      priorityColorContainer.style.setProperty('--priority-color', priority.color);
      field.setAttribute('aria-label', `Priority: ${priority.name}. Press to change priority.`);

      return;
    }

    field.textContent = data[fieldDataType];

    // Unhide the subtasks badge showing the number of completed and the total number of subtasks if the latter is not zero.
    if (fieldDataType === 'numberOfSubtasks') {
      const subtasksBadge = field.closest('.hidden');

      toggleHTMLElement(subtasksBadge, field.textContent > 0)
    }

    // Toggle the class used to style overdue tasks if the corresponding task is overdue (these styles do not apply if the task is marked as complete).
    toggleCSSClass(HTMLElement, 'overdue', data.isOverdue);
  });
}

// Renders the DOM elements that can be used to represent its argument (a task, a tasklist, etc.), replacing existing DOM elements already representing it.
const renderDataItem = (data) => {
  // Compared against the value of the `data-type` attribute of template elements. The value of this attribute is written in lowercase.
  const typeOfObject = getDataTypeOf(data).toLowerCase();

  const templatesOfTypeOfObject = Array.from(document.querySelectorAll(`template[data-type="${typeOfObject}"]`));

  if (templatesOfTypeOfObject.length === 0)
    throw new Error(`No HTML template elements of ${markAsCode('data-type')} equal to ${markAsCode(`"${typeOfObject}"`)} have been found.`);

  const dataID = data.id;

  templatesOfTypeOfObject.forEach(template => {
    const ElementNodeOfTypeOfObject = getCloneOfTemplateContent(template).firstElementChild;
    const parentOfTemplate = template.parentElement;

    parentOfTemplate.classList.remove('hidden');

    ElementNodeOfTypeOfObject.dataset.id = dataID;

    populateHTMLElement(ElementNodeOfTypeOfObject);

    const existingElementNodeOfSameID = parentOfTemplate.querySelector(`[data-id="${dataID}"]`);

    if (existingElementNodeOfSameID !== null)
      existingElementNodeOfSameID.replaceWith(ElementNodeOfTypeOfObject);
    else
      parentOfTemplate.appendChild(ElementNodeOfTypeOfObject);
  });
}

const renderData = (...data) => data.forEach(dataItem => renderDataItem(dataItem));

export { renderData };
