import { validateDataType } from "../validateDataType"

const CSS_HIDDEN_CLASS = 'hidden';

const toggleCSSClass = (HTMLElement, CSSClass, includeCSSClass) => {
  validateDataType(CSSClass, 'CSSClass', ['String']);
  validateDataType(includeCSSClass, 'includeCSSClass', ['Boolean']);

  if (includeCSSClass)
    HTMLElement.classList.add(CSSClass);
  else
    HTMLElement.classList.remove(CSSClass);
}

const toggleHTMLElement = (HTMLElement, includeHTMLElement) => {
  validateDataType(includeHTMLElement, 'includeHTMLElement', ['Boolean']);

  toggleCSSClass(HTMLElement, CSS_HIDDEN_CLASS, !includeHTMLElement);
}

export { toggleCSSClass, toggleHTMLElement };
