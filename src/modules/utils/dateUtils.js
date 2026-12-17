import { validateDataType } from "./validateDataType"

const isDateValid = (date) => {
  validateDataType(date, 'date', ['Date', 'Null']);

  if (date === null)
    return true;

  const isDateValid = !(Number.isNaN(date.valueOf()));

  return isDateValid;
}

// Sets the time component of the argument (if it is a date) to zero hours, minutes, seconds, and milliseconds, allowing for time-independent date comparisons.
const resetTimeToZero = (date) => {
  validateDataType(date, 'date', ['Date', 'Null']);

  if (date !== null)
    date.setHours(0, 0, 0, 0);

  // Return the modified date object for convenience.
  return date;
}

export { isDateValid, resetTimeToZero };
