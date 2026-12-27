// Source: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze#deep_freezing
// The object passed to this function should not contain cycles in its reference graph, otherwise an endless loop will be triggered. Read more on the page linked to above.

const deepFreeze = (object) => {
  // There is no need to validate that the argument passed is an object (has `Object.prototype` in its prototype chain), since `Reflect.ownKeys` throws an error when that condition is not satisfied.
  const ownKeys = Reflect.ownKeys(object);

  for (const key of ownKeys) {
    const value = object[key];

    if ((value && typeof value === 'object') || typeof value === 'function') {
      deepFreeze(value);
    }
  }

  return Object.freeze(object);
}

export { deepFreeze };
