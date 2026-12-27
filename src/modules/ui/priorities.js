import { deepFreeze } from "../utils/deepFreeze";

// TODO: Implement a better design for this module.

// Maps valid priority values (see the `Task` class definition) to UI priorities, each having a name and a color or two for light and dark themes.
const allPriorities = deepFreeze({
  '-1': { name: 'low', color: '#907104' },
  '0': { name: 'normal', color: '#058824' },
  '1': { name: 'high', color: '#EB0528' },

  // Setting the value of the `color` key to `'initial'` causes elements responsible for displaying the priority color to use the default value set in the stylesheet (which might be a variable whose color value changes per theme).
  'null': { name: 'unset', color: 'initial' },
});

// Colors have been chosen such that they achieve a contrast of 3:1 or higher with the surrounding colors, which is required by WCAG 2 Conformance Level AA for user interface components (Read more: https://webaim.org/articles/contrast/#sc1411)
// Unset priority uses the foreground color of each theme (`color: 'initial'`), while other priorities use colors derived directly or indirectly from the brand color using the OKLCH color space, avoiding non-sRGB colors.

// UI priority methods
// TODO: Install methods on object prototypes.

const getPriorityOfValue = (priorityValue) => allPriorities[priorityValue];

export {
  getPriorityOfValue
}
