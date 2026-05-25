import { initializeApp } from 'firebase-admin/app';

initializeApp();

export { syncFloorStatus, syncFloorStatusOnTableMode } from './syncFloorStatus';
