import React from "react";
import { updateState } from "../../slices/calendar";
import { useDispatch, useSelector } from "../../store";
import type { CalendarView } from "../../types/calendar";

const useCalendarUtils = () => {
  const dispatch = useDispatch();

  const handleDateToday = (calendarRef): void => {
    const calendarEl = calendarRef.current;

    if (calendarEl) {
      const calendarApi = calendarEl.getApi();

      calendarApi.today();
      dispatch(updateState("date", calendarApi.getDate()));
    }
  };

  const handleViewChange = (newView: CalendarView, calendarRef): void => {
    const calendarEl = calendarRef.current;

    if (calendarEl) {
      const calendarApi = calendarEl.getApi();

      calendarApi.changeView(newView);
      dispatch(updateState("view", newView));
    }
  };

  return {
    handleDateToday,
    handleViewChange,
  };
};

export default useCalendarUtils;
