import { validateDataType } from "../../utils/validateDataType";

const getCloneOfTemplateContent = (templateElement) => {
  validateDataType(templateElement, 'templateElement', ['HTMLTemplateElement']);

  const templateElementClone = document.importNode(templateElement.content, true);

  return templateElementClone;
}

export { getCloneOfTemplateContent };
