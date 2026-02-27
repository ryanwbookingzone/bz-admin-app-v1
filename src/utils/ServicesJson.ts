
import moment from 'moment';
import { gameCardItemsJson, pricePerGameJson, pricePerHoursJson, pricePerPersonJson } from './InitialValues';
import { Utils } from 'src/services/Utils';

export const depositDetailsJson = {
  refundStatus: "false",
  refundType: "",
  refundAmount: "",
  refundSymbol: "",
  timeAdvanceValue: "",
  period: "",
  upfrontDepositStatus: "false",
  depositAmount: "",
  depositSymbol: ""
}

export const purchaseItemsJson = {
  id: Utils.getuuId(),
  name: '',
  price: 0,
  tax: '',
  timeFrame: '',
  currencySymbol: '$'
};

export const guestJson = {
  id: Utils.getuuId(),
  Customer: '',
  priceAnnually: '',
  priceMonthly: '',
  items: [],
  gcItems: [],
  currencySymbol: '$'
};

export const reservationJson: any = {
  from: new Date(),
  to: moment().add(30, 'minutes').toDate(),
  fromMin: (moment().hour() * 60) + moment().minute(),
  toMin: (moment().add(30, 'minutes').hour() * 60) + moment().add(30, 'minutes').minute(),
  increment: '',
  pricePerHours: [pricePerHoursJson],
  pricePerGame: [pricePerGameJson],
  pricePerPerson: [pricePerPersonJson]
};

export const scheduleJson = {
  days: [],
  startDate: null,
  endDate: null,
  venueDetail: [{
    serviceCategory: '',
    venueType: '',
    from: null,
    to: null,
    serviceDescription: '',
    bookingType: ''
  }],
  gameDesc: '',
  laneDesc: '',
  minMaxGuestStatus: true,
  pricesStatus: true,
  showGameCard: false,
  perHourAsGuest: 'guest',
  reservationSlotType: 'session',
  isSingleDates: false,
  singleDates: [new Date()],
  perGame: {
    visible: false,
    description: ''
  },
  perHour: {
    visible: false,
    description: ''
  },
  perPerson: {
    visible: false,
    description: ''
  },
  maxGuest: '',
  maxGame: '',
  perGameDuration: 10,
  minGuest: '',
  maxGuestAllowed: '',
  maxPackageAllowed: 1,
  guestPerPackage: '',
  note: '',
  gameCardItems: [gameCardItemsJson],
  purchaseItems: [purchaseItemsJson],
  bookingDuration: [],
  customerTypes: ['Child'],
  personTypes: ['Per Person'],
  reservationSlots: [reservationJson],
  waitDepositDetails: depositDetailsJson,
  bookingDepositDetails: depositDetailsJson
};

export interface IError {
  days?: any,
  dateRange?: {
    startDate?: any,
    endDate?: any
  },
  purchaseItems?: any,
  bookingDuration?: any,
  reservationSlots?: any,
}

export const bookingJson = {
  serviceCategory: '',
  venueType: '',
  from: '',
  to: '',
  serviceDescription: '',
  bookingType: ''
};

export const bookingDataJson = {
  userId: '',
  status: ''
};

export const bookingItemJson = {
  businessId: "",
  outletId: "",
  outletName: "",
  serviceId: "",
  serviceConfigId: "",
  serviceItemId: "",
  serviceItemType: "",
  itemEntityType: "",
  planType: "",
  perGameDuration: "",
  date: "",
  start: null,
  end: null,
  status: "",
  venueServiceCount: null,
  slot: ""
};

export const defaultBookingStates = [
  { key: 'Initiated', value: 'initiated' },
  { key: 'Successful', value: 'successful' },
  { key: 'In Progress', value: 'inprogress' },
  { key: 'Done', value: 'done' },
  { key: 'Cancel', value: 'cancel' }
];

export const initiatedStates = [
  { key: 'Initiated', value: 'initiated' },
  { key: 'Cancel', value: 'cancel' }
];

export const successStates = [
  { key: 'Successful', value: 'successful' },
  { key: 'In Progress', value: 'inprogress' },
  { key: 'Done', value: 'done' },
  { key: 'Cancel', value: 'cancel' }
];

export const inprogressStates = [
  { key: 'In Progress', value: 'inprogress' },
  { key: 'Done', value: 'done' },
  { key: 'Cancel', value: 'cancel' }
];

export const cancelState = [
  { key: 'Cancel', value: 'cancel' }
];

export const doneState = [
  { key: 'Done', value: 'done' }
];

export const addonItemJson = {
  itemName: "",
  price: "",
  taxFlat: "",
  taxPer: "",
  currencySymbol: "",
  timeFrame: "",
  stock: "",
  available: "",
  tags: [],
  imageUrl: "",
  description: "",
  enable: true
};

const packageGuest = {
  id: Utils.getuuId(),
  guest: 'Package',
  price: 0,
  tax: '',
  items: [],
  gcItems: [],
  currencySymbol: '$'
};

const additionalGuest = {
  id: Utils.getuuId(),
  guest: 'Additional Guest',
  price: 0,
  tax: '',
  items: [],
  gcItems: [],
  currencySymbol: '$'
};

export const packageJson = [
  packageGuest,
  additionalGuest
];

export const serviceTaxJson = {
  type: "",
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
  key: ""
};

export const processingFeeJson = {
  details: [
    {
      type: "",
      taxApplied: [],
      name: "",
      amountFlat: 0,
      amountPer: 0,
      description: "",
      refundType: "",
      refundAmount: 0,
      refundSymbol: "flat",
      timeAdvance: 0,
      timeAdvanceSymbol: "",
      status: false,
      key: "",
      feeBasedOn: "1"
    }
  ]
};

export const giftCardPriceJson = {
  giftCardPrice: 0,
  buyingPrice: 0,
};

export const splitPaymentJson = {
  customerDetails: {
    email: "",
    name: "",
    phone: ""
  },
  splitAmt: 0,
  desc: "test",
  status: false
};
