import { combineReducers } from '@reduxjs/toolkit';
import { reducer as calendarReducer } from '../slices/calendar';
import { reducer as chatReducer } from '../slices/chat';
import { reducer as kanbanReducer } from '../slices/kanban';
import { reducer as mailReducer } from '../slices/mail';
import { reducer as qrReducer } from '../slices/qrScan';
import { reducer as paymentReducer } from '../slices/payment';
import { reducer as accountingReducer } from '../slices/accounting';
import { reducer as serviceItemReducer } from '../slices/serviceItem';
import calendarFormReducer from '../slices/calendarForm';

const rootReducer = combineReducers({
  calendar: calendarReducer,
  chat: chatReducer,
  kanban: kanbanReducer,
  mail: mailReducer,
  qr: qrReducer,
  payment: paymentReducer,
  acc: accountingReducer,
  serviceItem: serviceItemReducer,
  calendarForm: calendarFormReducer
});

export default rootReducer;
