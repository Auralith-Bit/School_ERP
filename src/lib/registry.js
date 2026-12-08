/* ============================= VIEW REGISTRY ============================= */
export const RENDER = {};
export const VIEWS = {};
export function registerView(id, component){
  VIEWS[id] = component;
  return component;
}

if (typeof window !== 'undefined') {
  window.RENDER = RENDER;
}