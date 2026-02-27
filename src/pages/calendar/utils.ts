import type { CalendarEvent, CalendarView } from '../../types/calendar';
import type { RootState } from '../../store';
import { alpha, experimentalStyled } from '@material-ui/core/styles';
import type {
  ElementType,
  ReactNode
} from 'react';
import ViewConfigIcon from '@material-ui/icons/ViewComfy';
import ViewWeekIcon from '@material-ui/icons/ViewWeek';
import ViewDayIcon from '@material-ui/icons/ViewDay';
import moment from 'moment';
import { updateState } from 'src/slices/calendar';
import zIndex from '@material-ui/core/styles/zIndex';

export const setCalenderView = (calendarRef, outletId, dispatch) => {
    const calendarEl = calendarRef.current;

    if (calendarEl) {
      const calendarApi = calendarEl.getApi();
      const newView = outletId ? 'resourceTimelineDay' : 'timeGridWeek';

      calendarApi.changeView(newView);
      // setView(newView);
      dispatch(updateState('view', newView))
      // calendar
    }
};

export const selectedEventSelector = (state: RootState): CalendarEvent | null => {
  const { events, selectedEventId } = state.calendar;

  if (selectedEventId) {
    return events.find((_event) => _event.id === selectedEventId);
  }

  return null;
};

export const cusDetails = {
  type: '',
  name: '',
  prefix: null,
  bookingEmail: '',
  paymentEmail: '',
  bookingPhone: '',
  paymentPhone: '',
  bookingId: '',
  guestHonorName: '',
  guestHonorAge: '',
}

export const INITIAL_RESOURCES = [];

export const FullCalendarWrapper = experimentalStyled('div')(
  ({ theme }) => (
    {
      '& .fc-license-message': {
        display: 'none'
      },
      '& .fc': {
        '--fc-event-bg-opacity': 0.25,
        '--fc-border-color': theme.palette.divider,
        '--fc-daygrid-event-dot-width': '10px',
        '--fc-event-text-color': 'white',
        '--fc-event-bg-color': 'green',
        '--fc-list-event-hover-bg-color': theme.palette.background.default,
        '--fc-neutral-bg-color': theme.palette.background.default,
        '--fc-page-bg-color': theme.palette.background.default,
        '--fc-today-bg-color': alpha(theme.palette.primary.main, 0.25),
        color: theme.palette.text.primary,
        fontFamily: theme.typography.fontFamily,
        zIndex: -1
      },
      '& .fc .fc-col-header-cell-cushion .fc-timeline-slot-cushion': {
        paddingBottom: '20px',
        paddingTop: '20px',
        paddingLeft: '50px'
      },
      '& .fc .fc-day-other .fc-daygrid-day-top': {
        color: theme.palette.text.secondary
      },
      '& .fc-daygrid-event': {
        padding: '10px',
        margin: '100px'
      },
      '& .fc-timeline-slot-frame': {
        width: '150px'
      },
      '& .fc .fc-timeline-slot-cushion': {
        width: '150px',
        padding: '4px 5px'
        // white-space: 'nowrap'
      },
      '& .fc-datagrid-header .fc-scrollgrid-sync-table': {
        width: '485px'
      },
      '& .fc-datagrid-body .fc-scrollgrid-sync-table': {
        width: '485px'
      },
      '& .fc-h-event': {
        height: '46px'
      },
      '& .fc-event-title': {
        color: 'white',
      },
      '& .fc .fc-bg-event': {
        opacity: 1
      }
    }
  )
);

export interface CalendarToolbarProps {
  children?: ReactNode;
  outletId?: string;
  searchFilter?: boolean;
  onFilterChange?: (filter) => void;
  openSidebar?: boolean;
  openWaitlistView?: boolean;
  isMenuOpen?: boolean;
  onAddClick?: () => void;
  onDateNext?: () => void;
  onDatePrev?: () => void;
  onDateToday?: () => void;
  onViewChange?: (view: CalendarView) => void;
  onDateChange?: (any) => any;
  handleViewWaitlist: any;
  getBookingList: any;
  getBlockedSlotList: any;
  handleUnblockSlots: any;
  refreshCalendar: boolean;
  deleteLoader: boolean;
  isBlocksLoading: boolean;
  ref?: any;
  handleFreeResource: any;
}

export interface ViewOption {
  icon: ElementType;
  label: string;
  value: CalendarView;
}

export const viewOptions: ViewOption[] = [
  {
    icon: ViewConfigIcon,
    label: 'Month',
    value: 'dayGridMonth'
  },
  {
    icon: ViewWeekIcon,
    label: 'Week',
    value: 'resourceTimelineWeek'
  },
  {
    icon: ViewDayIcon,
    label: 'Time',
    value: 'resourceTimelineDay'
  },
  {
    icon: ViewDayIcon,
    label: 'Today',
    value: 'resourceTimelineDay'
  },
];

export const customerDetailValidation = (formValues) => {
  // const formValues = formRef.current?.values;
  if (formValues.name === '') {
    return false;
  } else if (formValues.bookingEmail === '' && formValues.bookingPhone === '') {
    return false;
  } else {
    return true;
  }
};

export const handleStartTime = (startTime, calendarRef) => {
  const calendarScrollTime = moment(startTime).format('HH:mm A');
  let calendarApi = calendarRef && calendarRef.current && calendarRef.current.getApi();
  if (calendarApi) {
    calendarApi.scrollToTime(calendarScrollTime);
  }
};
