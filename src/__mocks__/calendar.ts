import {
  addDays,
  endOfDay,
  setHours,
  setMinutes,
  startOfDay,
  subDays
} from 'date-fns';
import { mock } from '../lib/axios';
import type { CalendarEvent } from '../types/calendar';
import createResourceId from '../utils/createResourceId';

const cloneDeep = (data) => JSON.parse(JSON.stringify((
  data
)));

const now = new Date();

let events: CalendarEvent[] = [];

mock
  .onGet('/api/calendar/events')
  .reply(200, { events });

mock
  .onPost('/api/calendar/events/new')
  .reply((request) => {
    try {
      const {
        day,
        description,
        end,
        start,
        title
      } = JSON.parse(request.data);

      // Make a deep copy
      const clonedEvents = cloneDeep(events);

      // Create the new event
      const event = {
        id: createResourceId(),
        day,
        description,
        end,
        start,
        title
      };

      // Add the new event to events
      clonedEvents.push(event);

      // Save changes
      events = clonedEvents;

      return [200, { event }];
    } catch (err) {
      console.error('[Mock]: ', err);
      return [500, { message: 'Internal server error' }];
    }
  });

mock
  .onPost('/api/calendar/events/update')
  .reply((request) => {
    try {
      const { eventId, update } = JSON.parse(request.data);

      // Make a deep copy
      const clonedEvents = cloneDeep(events);

      // Find the event that will be updated
      const event = events.find((_event) => _event.id === eventId);

      if (!event) {
        return [404, 'Event not found'];
      }

      // Update the event
      Object.assign(event, update);

      // Save changes
      events = clonedEvents;

      return [200, { event }];
    } catch (err) {
      console.error('[Mock]: ', err);
      return [500, { message: 'Internal server error' }];
    }
  });

mock
  .onPost('/api/calendar/events/remove')
  .reply((request) => {
    try {
      const { eventId } = JSON.parse(request.data);

      // Make a deep copy
      const clonedEvents = cloneDeep(events);

      // Find the event that will be removed
      const event = events.find((_event) => _event.id === eventId);

      if (!event) {
        return [404, 'Event not found'];
      }

      events = events.filter((_event) => _event.id !== eventId);

      // Save changes
      events = clonedEvents;

      return [200, { eventId }];
    } catch (err) {
      console.error('[Mock]: ', err);
      return [500, { message: 'Internal server error' }];
    }
  });
