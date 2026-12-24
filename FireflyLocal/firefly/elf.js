// World identity is resolved before the UI, tool previews and save manager initialize.
const world = typeof location !== 'undefined' && new URLSearchParams(location.search).get('world');
export const capital = world === 'selene';
export const elf = capital || world === 'grove';
export const groveKey = 'cottage-island-grove-v1';
