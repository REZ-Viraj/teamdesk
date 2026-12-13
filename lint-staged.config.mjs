export default {
  'backend/**/*.{ts,tsx,js,jsx,mjs,cjs}': [
    'prettier --write',
    'npm exec --prefix backend -- eslint --fix',
  ],
  'frontend/**/*.{ts,tsx,js,jsx,mjs,cjs}': [
    'prettier --write',
    'npm exec --prefix frontend -- eslint --fix',
  ],
  '**/*.{json,md,yml,yaml,css,scss,html}': 'prettier --write',
};
