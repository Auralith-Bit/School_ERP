import { useSyncExternalStore } from 'react';
import { subscribe, getState } from '../lib/router.js';

export default function useSyncedView(){
  return useSyncExternalStore(subscribe, getState, getState);
}