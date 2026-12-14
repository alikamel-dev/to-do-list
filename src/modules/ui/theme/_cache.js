const pageHeader = document.querySelector('#page-header');

const toggleThemeButton = document.querySelector('#theme-toggle');
const toggleThemeButtonIcon = toggleThemeButton.querySelector('use');

const followOperatingSystemThemeButton = document.querySelector('#follow-system-theme');

const userPreferredThemeLocalStorageItem = 'userPreferredTheme';

export {
  pageHeader,

  toggleThemeButton,
  toggleThemeButtonIcon,

  followOperatingSystemThemeButton,

  userPreferredThemeLocalStorageItem,
};
