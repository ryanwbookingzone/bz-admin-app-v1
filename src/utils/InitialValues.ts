import moment from 'moment';
import VenueDetail from 'src/pages/venueDetail/VenueDetail';
import { Utils } from 'src/services/Utils';
import { scheduleJson } from './ServicesJson';

export const defaultWaiver = [
  {
    key: 'BEF_ADD',
    name: 'Before Add-on',
    status: false,
    title: '',
    url: ''
  },
  {
    key: 'AFT_ADD',
    name: 'After Add-on',
    status: false,
    title: '',
    url: ''
  },
  {
    key: 'AFT_BOOK',
    name: 'After Booking',
    status: false,
    title: '',
    url: ''
  },
  {
    key: 'POST_BOOK1',
    name: 'Front desk 1',
    status: false,
    title: '',
    url: ''
  },
  {
    key: 'POST_BOOK2',
    name: 'Front desk 2',
    status: false,
    title: '',
    url: ''
  },
  {
    key: 'POST_BOOK3',
    name: 'Front desk 3',
    status: false,
    title: '',
    url: ''
  }
];

export const frontDeskWaiver = [{
  key: 'POST_BOOK1',
  name: 'Front desk 1',
  status: false,
  title: '',
  url: ''
},
{
  key: 'POST_BOOK2',
  name: 'Front desk 2',
  status: false,
  title: '',
  url: ''
},
{
  key: 'POST_BOOK3',
  name: 'Front desk 3',
  status: false,
  title: '',
  url: ''
}];

export const purchaseItemsJson = {
  id: Utils.getuuId(),
  name: '',
  price: 0,
  tax: '',
  timeFrame: '',
  currencySymbol: '$'
};

export const gameCardItemsJson = {
  id: Utils.getuuId(),
  name: "",
  price: 0,
  valueType: "", // "pointvalue"/"dollarValue" 1/2
  value: 0,
  tax: 0,
  timeFrame: "" // "ALL"/"PER"/"5"/"10".../"120"
};

export const questionItemJson = {
  id: Utils.getuuId(),
  placement: "", // "before add-on"/"after add-on" 1/2
  type: "",
  question: "",
  jotformKey: "",
  showinPWA: false
};

export const pricePerGameJson = {
  id: Utils.getuuId(),
  type: 'Child',
  price: 0,
  tax: '',
  items: [],
  gcItems: [],
  currencySymbol: '$'
};

export const pricePerHoursJson = {
  id: Utils.getuuId(),
  guest: 'Guest',
  price: 0,
  tax: '',
  items: [],
  gcItems: [],
  currencySymbol: '$',
};

export const pricePerPersonJson = {
  id: Utils.getuuId(),
  type: 'Per Person',
  isSlotSetting: false,
  timeFrame: [{
    time: '',
    price: 0,
    tax: '',
    items: [],
    gcItems: [],
    currencySymbol: '$',
    slotCount: '',
    minGuest: '',
    maxGuest: ''
  }]
};

const buynowFrequencyJson = {
  visible: false,
  description: ''
}

const venueDetailJson = {
  serviceCategory: '',
  venueType: '',
  from: null,
  to: null,
  serviceDescription: '',
  bookingType: ''
};

export const newScheduleJson = {
  isActive: true,
  venueDetail: [venueDetailJson],
  gameDesc: '',
  laneDesc: '',
  perGame: buynowFrequencyJson,
  perHour: buynowFrequencyJson,
  perPerson: buynowFrequencyJson,
  minMaxGuestStatus: true,
  pricesStatus: true,
  showGameCard: false,
  maxGuest: '',
  maxGame: '',
  perGameDuration: 10,
  minGuest: '',
  maxGuestAllowed: '',
  maxPackageAllowed: 1,
  guestPerPackage: '',
  perHourAsGuest: 'guest',
  bookingDuration: [],
  reservationSlotType: 'session',
  gameCardItems: [gameCardItemsJson],
  note: '',
  purchaseItems: [purchaseItemsJson],
  customerTypes: ['Child'],
  personTypes: ['Per Person'],
  reservationSlots: [
    {
      from: new Date(),
      to: moment().add(30, 'minutes').toDate(),
      fromMin: (moment().hour() * 60) + moment().minute(),
      toMin: (moment().add(120, 'minutes').hour() * 60) + moment().add(120, 'minutes').minute(),
      increment: '',
      musicDes: '',
      pricePerHours: [pricePerHoursJson],
      pricePerGame: [pricePerGameJson],
      pricePerPerson: [pricePerPersonJson]
    }
  ],
  waitDepositDetails: {
    refundStatus: "false",
    refundType: "",
    refundAmount: "",
    refundSymbol: "flat",
    timeAdvanceValue: "",
    period: "hrs",
    upfrontDepositStatus: 'false',
    depositAmount: "",
    depositSymbol: "flat"
  },
  bookingDepositDetails: {
    refundStatus: "false",
    refundType: "",
    refundAmount: "",
    refundSymbol: "flat",
    timeAdvanceValue: "",
    period: "hrs",
    upfrontDepositStatus: 'false',
    depositAmount: "",
    depositSymbol: "flat"
  }
}

export const timeInAdv = {
  value: '',
  symbol: 'min'
}

export const postStartTimeWindow = {
  value: 30,
  symbol: 'minutes'
}

export const buyNowFormValues = {
  id: '',
  title: '',
  description: '',
  richDescription: '',
  topDescription: '',
  topRichDescription: '',
  videoUrl: '',
  newDateTypePlan: true,
  showImgAsBanner: false,
  pwaStatus: true,
  adminStatus: true,
  walkinStatus: false,
  waiverStatus: false,
  sessionStatus: false,
  packageStatus: false,
  waitlistStatus: false,
  adminAutoAssignStatus: true,
  pwaAutoAssignStatus: true,
  isProfilePicRequired: false,
  allowCustomerEdit: false,
  enableImmediatePayment: false,
  gameCardStatus: false,
  waiver: defaultWaiver,
  enableTopEditor: false,
  hideSingleTime: false,
  guestReport: {
    key: 'guest_report',
    name: 'Report ID',
    status: false,
    title: '',
    url: ''
  },
  guestReport2: {
    key: 'guest_report_second',
    name: 'Second Report ID',
    status: false,
    title: '',
    url: ''
  },
  guestListReport: {
    key: 'guest__list_report',
    name: 'Guest List Report ID',
    status: false,
    title: '',
    url: ''
  },
  maximumTimeAdvance: timeInAdv,
  minimumTimeAdvance: timeInAdv,
  postStartTimeWindow: postStartTimeWindow,
  schedules: [
    {
      days: [],
      scheduleId: '',
      scheduleIndex: 0,
      accountingDataSet: [],
      startDate: null,
      endDate: null,
      isSingleDates: false,
      singleDates: [{
        dates: [{ date: new Date(), name: "" }]
      }],
      dateRange: [newScheduleJson]
    }
  ],
  processingFeeDetails: {
    details: [
      {
        type: "",
        serviceCategory: "",
        taxApplied: [],
        name: "",
        amountFlat: 0,
        amountPer: 0,
        description: "",
        refundType: "",
        refundAmount: "",
        refundSymbol: "flat",
        timeAdvance: "",
        timeAdvanceSymbol: "",
        status: false,
        taxFlag: false,
        key: ""
      }]
  },
  submit: null,
  questions: {
    details: [questionItemJson]
  }
};

export const managerInitialValues = {
  firstName: '',
  lastName: '',
  email: '',
  toAddressesList: [],
  phone: '',
  status: true,
  outletIds: [],
  isBAdmin: false,
  senderAddress: "no-reply@bz-email.com",
  replyAddress: [
    "no-reply@bz-email.com"
  ],
};

export const blockInitialValues = {
  blockedSlots: [{
    date: new Date(),
    start: new Date(),
    end: new Date(),
    resource: '',
    startMin: Utils.getTimeInMinutes(moment(new Date()).hours(), moment(new Date()).minutes()),
    endMin: Utils.getTimeInMinutes(moment(new Date()).hours(), moment(new Date()).minutes()),
    from: '',
    to: '',
    serviceCategory: '',
    title: '',
    blockFlag: true,
    isRepeat: false,
    repeat: {
      recurrence: 0,
      frequency: '',
      days: [],
      startDate: new Date(),
      endDate: new Date()
    }
  }]
};

export const manualAdjustmentJson = {
  name: "",
  desc: "",
  amount: undefined,
  adjustedValue: undefined,
  adjustmentType: 2,        //adjustmentType => 1,2  //perc, flat,
  adjustmentDirection: 1,   //adjustmentDirection => 1,2  //add, substract,
  prevBalance: undefined,
  prevBookingTotal: undefined,
  balance: undefined,
  bookingTotal: undefined
};