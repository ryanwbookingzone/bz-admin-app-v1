import { Moment } from "moment";

export interface CalendarEvent {
  id?: string;
  day: Date;
  color?: string;
  description: string;
  title: string;
  end: Date;
  start: Date;
  serviceCategory?: string;
  serviceDescription?: any;
  estimateTime?: string,
  waitingTime?: string,
  resourceIds?: any;
  name?: string;
  email?: string;
  phone?: string;
  submit?: boolean;
}

export type CalendarView =
  | 'dayGridMonth'
  | 'timeGridWeek'
  | 'timeGridDay'
  | 'resourceTimelineDay'
  | 'resourceTimelineWeek'
  | 'listWeek';
