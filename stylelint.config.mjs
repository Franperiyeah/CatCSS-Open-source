/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],

  rules: {
    'color-hex-length': 'long',
    'selector-max-id': 0,
    'declaration-no-important': true,
    'custom-property-pattern': '^[a-z][a-z0-9-]*$',
  },
};
