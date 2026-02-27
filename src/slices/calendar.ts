import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from '../lib/axios';
import type { AppThunk } from '../store';
import type { CalendarEvent } from '../types/calendar';
import { bookingStatusList } from 'src/constants';

interface CalendarState {
  events: CalendarEvent[];
  isModalOpen: boolean;
  selectedEventId: string | null;
  selectedRange: {
    start: number;
    end: number;
  } | null;
  bookingData: any;
  bookingItem: any;
  isSidebarOpen: boolean;
  isMobile:boolean;
  isCalendarReset: boolean
  isPaymentRefresh: boolean;
  depositDetails: any;
  waitDepositDetails: any;
  promoDetails: any;
  bookingDetail: any;
  customerDetails: any;
  date: any;
  view: any;
  serviceDetail: any;
  edit: boolean;
  status: string;
  waitlist: any;
  venueList: any;
  resourceDetail: any;
  venueResource: any;
  venueAvailList: any;
  isPastTime: any;
  selOutlet: any;
  blockedSlotList: any;
  openAddon: boolean;
  timeSlots: any;
  gcDetails: any;
  locationDetails: any;
  isIpad: any;
  addonAlertData: any;
  planQuestions: any;
  adminHost: boolean;
  quesExpanded: boolean;
  outletTags: any;
  isTipAddedBefore: boolean;
  tipSource: string;
  isLimitExceed: boolean;
  pendingBookings: any;
}

const bookingDetailJson = {};

const bookingDataJson = {
  userId: '',
  status: ''
}

const bookingItemJson = {
  businessId: "",
  outletId: "",
  outletName: "",
  serviceId: "",
  serviceConfigId: "",
  serviceItemId: "",
  serviceItemType: "",
  itemEntityType: "",
  planType: "",
  date: "",
  start: null,
  end: null,
  status: bookingStatusList.initiated,
  lanes: null,
  slot: "",
  isWaitList: false
}

const depositDetailsJson = {
  refundStatus: "",
  refundType: "",
  refundAmount: "",
  refundSymbol: "",
  timeAdvanceValue: "",
  period: "",
  upfrontDepositStatus: "",
  depositAmount: "",
  depositSymbol: "",
}

const promoDetailsJson = {
  isPromoApplied: false,
  promoCode: "",
  discountApplied: 0,
  isCurrentlyApplied: false,
  isApplyingPromo: false
}

const giftCardJson = {
  isGCApplied: false,
  gcCode: "",
  redeemAmount: 0,
  isValid: false,
  isError: false,
  details: {},
  isCurrentlyApplied: false,
  isApplyingGC: false
}

const initialState: CalendarState = {
  events: [],
  isModalOpen: false,
  selectedEventId: null,
  selectedRange: null,
  bookingData: bookingDataJson,
  bookingItem: bookingItemJson,
  isSidebarOpen: true,
  isMobile:true,
  isCalendarReset: false,
  isPaymentRefresh:false,
  depositDetails: depositDetailsJson,
  waitDepositDetails: depositDetailsJson,
  promoDetails: promoDetailsJson,
  bookingDetail: bookingDetailJson,
  customerDetails: {},
  date: new Date(),
  view: '',
  serviceDetail: '',
  edit: false,
  status: '',
  waitlist: [],
  venueList: [],
  resourceDetail: '',
  venueResource: '',
  venueAvailList: [],
  selOutlet: '',
  blockedSlotList: [],
  openAddon: false,
  timeSlots: '',
  isPastTime: false,
  gcDetails: giftCardJson,
  locationDetails: {},
  isIpad: false,
  addonAlertData: {},
  planQuestions: [],
  adminHost: false,
  quesExpanded: false,
  outletTags: [],
  isTipAddedBefore: false,
  tipSource: '',
  isLimitExceed: false,
  pendingBookings: []
};

const slice = createSlice({
  name: 'calendar',
  initialState,
  reducers: {
    updateState(
      state: CalendarState,
      action: PayloadAction<any>
    ): void {
      const { key, value } = action.payload;

      state[key] = value;
    },
    getEvents(
      state: CalendarState,
      action: PayloadAction<{ events: CalendarEvent[] }>
    ): void {
      const { events } = action.payload;

      state.events = events;
    },
    createEvent(
      state: CalendarState,
      action: PayloadAction<{ event: CalendarEvent }>
    ): void {
      const { event } = action.payload;

      state.events.push(event);
    },
    selectEvent(
      state: CalendarState,
      action: PayloadAction<{ eventId?: string }>
    ): void {
      const { eventId = null } = action.payload;

      state.isModalOpen = true;
      state.selectedEventId = eventId;
    },
    updateEvent(
      state: CalendarState,
      action: PayloadAction<{ event: CalendarEvent }>
    ): void {
      const { event } = action.payload;

      state.events = state.events.map((_event) => {
        if (_event.id === event.id) {
          return event;
        }

        return _event;
      });
    },
    deleteEvent(
      state: CalendarState,
      action: PayloadAction<{ eventId: string }>
    ): void {
      const { eventId } = action.payload;

      state.events = state.events.filter((event) => event.id !== eventId);
    },
    setBookingData(
      state: CalendarState,
      action: PayloadAction<{ bookingData: any }>
    ): void {
      const { bookingData } = action.payload;
      state.bookingData = bookingData;
    },
    setBookingItem(
      state: CalendarState,
      action: PayloadAction<{ bookingItem: any }>
    ): void {
      const { bookingItem } = action.payload;
      state.bookingItem = bookingItem;
    },
    setBookingDetail(
      state: CalendarState,
      action: PayloadAction<{ bookingDetail: any }>
    ): void {
      const { bookingDetail } = action.payload;
      state.bookingDetail = bookingDetail;
    },
    setCustomerDetails(
      state: CalendarState,
      action: PayloadAction<{ customerDetails: any }>
    ): void {
      const { customerDetails } = action.payload;
      state.customerDetails = customerDetails;
    },
    setPlanQuestions(
      state: CalendarState,
      action: PayloadAction<{ planQuestions: any }>
    ): void {
      const { planQuestions } = action.payload;
      state.planQuestions = planQuestions;
    },
    setAdminHost(
      state: CalendarState,
      action: PayloadAction<{ adminHost: boolean }>
    ): void {
      const { adminHost } = action.payload;
      state.adminHost = adminHost;
    },
    setQuesExpanded(
      state: CalendarState,
      action: PayloadAction<{ quesExpanded: any }>
    ): void {
      const { quesExpanded } = action.payload;
      state.quesExpanded = quesExpanded;
    },
    setDepositDetails(
      state: CalendarState,
      action: PayloadAction<{ depositDetails: any }>
    ): void {
      const { depositDetails } = action.payload;
      state.depositDetails = depositDetails;
    },
    setWaitDepositDetails(
      state: CalendarState,
      action: PayloadAction<{ waitDepositDetails: any }>
    ): void {
      const { waitDepositDetails } = action.payload;
      state.waitDepositDetails = waitDepositDetails;
    },
    setPromoDetails(
      state: CalendarState,
      action: PayloadAction<{ promoDetails: any }>
    ): void {
      const { promoDetails } = action.payload;
      state.promoDetails = promoDetails;
    },
    setGCDetails(
      state: CalendarState,
      action: PayloadAction<{ gcDetails: any }>
    ): void {
      const { gcDetails } = action.payload;
      state.gcDetails = gcDetails;
    },
    setLocationDetails(
      state: CalendarState,
      action: PayloadAction<{ locationDetails: any }>
    ): void {
      const { locationDetails } = action.payload;
      state.locationDetails = locationDetails;
    },
    selectRange(
      state: CalendarState,
      action: PayloadAction<{ start: number; end: number }>
    ): void {
      const { start, end } = action.payload;

      state.isModalOpen = true;
      state.selectedRange = {
        start,
        end
      };
    },
    openModal(state: CalendarState): void {
      state.isModalOpen = true;
    },
    closeModal(state: CalendarState): void {
      state.isModalOpen = false;
      state.selectedEventId = null;
      state.selectedRange = null;
    },
    setSidebarOpen(
      state: CalendarState,
      action: PayloadAction<{ isSidebarOpen: boolean }>
    ): void {
      const { isSidebarOpen } = action.payload;
      state.isSidebarOpen = isSidebarOpen;
    },
    setIsMobile(
      state: CalendarState,
      action: PayloadAction<{ isMobile: boolean }>
    ): void {
      const { isMobile } = action.payload;
      state.isMobile = isMobile;
    },
    setIsIpad(
      state: CalendarState,
      action: PayloadAction<{ isIpad: boolean }>
    ): void {
      const { isIpad } = action.payload;
      state.isIpad = isIpad;
    },
    setResetCalendar(
      state: CalendarState,
      action: PayloadAction<{ isCalendarReset: boolean }>
    ): void {
      const { isCalendarReset } = action.payload;
      state.isCalendarReset = isCalendarReset;
    },
    setIsPaymentRefresh(
      state: CalendarState,
      action: PayloadAction<{ isPaymentRefresh: boolean }>
    ): void {
      const { isPaymentRefresh } = action.payload;
      state.isPaymentRefresh = isPaymentRefresh;
    },
    setAddonAlertData(
      state: CalendarState,
      action: PayloadAction<{ addonAlertData: any }>
    ): void {
      const { addonAlertData } = action.payload;
      state.addonAlertData = addonAlertData;
    },
    setOutletTags(
      state: CalendarState,
      action: PayloadAction<{ outletTags: any }>
    ): void {
      const { outletTags } = action.payload;
      state.outletTags = outletTags;
    },
    setIsTipAddedBefore(
      state: CalendarState,
      action: PayloadAction<{ isTipAddedBefore: boolean }>
    ): void {
      const { isTipAddedBefore } = action.payload;
      state.isTipAddedBefore = isTipAddedBefore;
    },
    setTipSource(
      state: CalendarState,
      action: PayloadAction<{ tipSource: string }>
    ): void {
      const { tipSource } = action.payload;
      state.tipSource = tipSource;
    }
  }
});

export const { reducer } = slice;

export const getEvents = (): AppThunk => async (dispatch): Promise<void> => {
  const response = await axios.get<{ events: CalendarEvent[] }>('/api/calendar/events');

  dispatch(slice.actions.getEvents(response.data));
};

export const createEvent = (data: any): AppThunk => async (dispatch): Promise<void> => {
  const response = await axios.post<{ event: CalendarEvent }>('/api/calendar/events/new', data);

  dispatch(slice.actions.createEvent(response.data));
};

export const selectEvent = (eventId?: string): AppThunk => async (dispatch): Promise<void> => {
  dispatch(slice.actions.selectEvent({ eventId }));
};

export const updateEvent = (
  eventId: string,
  update: any
): AppThunk => async (dispatch): Promise<void> => {
  const response = await axios.post<{ event: CalendarEvent }>(
    '/api/calendar/events/update',
    {
      eventId,
      update
    }
  );

  dispatch(slice.actions.updateEvent(response.data));
};

export const deleteEvent = (eventId: string): AppThunk => async (dispatch): Promise<void> => {
  await axios.post(
    '/api/calendar/events/remove',
    {
      eventId
    }
  );

  dispatch(slice.actions.deleteEvent({ eventId }));
};

export const selectRange = (
  start: Date,
  end: Date
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.selectRange({
    start: start && start.getTime(),
    end: end && end.getTime()
  }));
};

export const setBookingData = (
  bookingData: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setBookingData({
    bookingData: bookingData
  }));
};

export const setBookingItem = (
  bookingItem: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setBookingItem({
    bookingItem: bookingItem
  }));
};

export const setDepositDetails = (
  depositDetails: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setDepositDetails({
    depositDetails: depositDetails
  }));
};

export const setWaitDepositDetails = (
  waitDepositDetails: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setWaitDepositDetails({
    waitDepositDetails: waitDepositDetails
  }));
};

export const setPromoDetails = (promoDetails): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setPromoDetails({
    promoDetails: promoDetails
  }));
};

export const setGCDetails = (gcDetails): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setGCDetails({
    gcDetails: gcDetails
  }));
};

export const setLocationDetails = (locationDetails): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setLocationDetails({
    locationDetails: locationDetails
  }));
};

export const setSidebarOpen = (
  isSidebarOpen: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setSidebarOpen({
    isSidebarOpen: isSidebarOpen
  }));
};

export const setIsMobile = (
  isMobile: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setIsMobile({
    isMobile: isMobile
  }));
};

export const setIsIpad = (
  isIpad: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setIsIpad({
    isIpad: isIpad
  }));
};

export const setResetCalendar = (
  isCalendarReset: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setResetCalendar({
    isCalendarReset: isCalendarReset
  }));
};

export const setIsPaymentRefresh = (
  isPaymentRefresh: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setIsPaymentRefresh({
    isPaymentRefresh: isPaymentRefresh
  }));
};

export const setBookingDetail = (
  bookingDetail: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setBookingDetail({
    bookingDetail: bookingDetail
  }));
};

export const setCustomerDetails = (
  customerDetails: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setCustomerDetails({
    customerDetails: customerDetails
  }));
};

export const setPlanQuestions = (
  planQuestions: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setPlanQuestions({
    planQuestions: planQuestions
  }));
};

export const setAdminHost = (
  adminHost: boolean
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setAdminHost({
    adminHost: adminHost
  }));
};

export const setQuesExpanded = (
  quesExpanded: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setQuesExpanded({
    quesExpanded: quesExpanded
  }));
};

export const setOutletTags = (outletTags: any): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setOutletTags({
    outletTags: outletTags
  }));
};

export const openModal = (): AppThunk => (dispatch): void => {
  dispatch(slice.actions.openModal());
};

export const closeModal = (): AppThunk => (dispatch): void => {
  dispatch(slice.actions.closeModal());
};

export const updateState = (key, value): AppThunk => (dispatch): void => {
  dispatch(slice.actions.updateState({ key, value }));
};

export const setAddonAlertData = (addonAlertData): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setAddonAlertData({
    addonAlertData: addonAlertData
  }));
};

export const setIsTipAddedBefore = (isTipAddedBefore: boolean): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setIsTipAddedBefore({
    isTipAddedBefore: isTipAddedBefore
  }));
};

export const setTipSource = (tipSource: string): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setTipSource({
    tipSource: tipSource
  }));
};

export default slice;
