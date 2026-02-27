export const slotTabs = [
    { label: 'Per Hour', value: 'PER_HOUR', type: 'perHour' },
    { label: 'Per Game', value: 'PER_GAME', type: 'perGame' },
    { label: 'Per Person', value: 'PER_PERSON', type: 'perPerson' }
];

export const refundTypeOptions = [
    { key: 'Partial', value: 'partial' },
    { key: 'Full', value: 'full' }
];

export const amountType = [
    { key: '$', value: 'flat' },
    { key: '%', value: 'perc' }
];

export const timeAdvanceOptions = [
    { key: 'Hrs', value: 'hrs' },
    { key: 'Days', value: 'day' }
];

export const minmaxTimeAdvanceOptions = [
    { key: 'Mins', value: 'min' },
    { key: 'Hrs', value: 'hrs' },
    { key: 'Days', value: 'day' }
];

export const postStartTimeWindowOptions = [
    { key: 'Mins', value: 'minutes' },
    { key: 'Hrs', value: 'hours' }
];

export const reservationTypeOptions = [
    // { key: 'All Reservations', value: 'ALL' },
    { value: 'SUCCESS', key: 'Reserved Bookings' },
    { value: 'WAIT', key: 'Waitlist Bookings' },
    { value: 'INITIATED', key: 'Initiated Bookings' },
    { value: 'CHECKIN', key: 'Checked In Bookings' }
    // { value: 'ADDON', key: 'Add On Bookings' }
];

export const bookingSortType = [
    { key: 'Booking Time', value: 'booking' },
    { key: 'Created Time', value: 'created' }
];

export const bookingFilterType = [
    { key: 'Booking Date', value: 'booking' },
    { key: 'Created Date', value: 'created' }
];

export const defaultBookingStates = [
    { key: 'Initiated', value: 'initiated' },
    { key: 'Successful', value: 'successful' },
    { key: 'In Progress', value: 'inprogress' },
    { key: 'Done', value: 'done' },
    // { key: 'Cancel', value: 'cancel' }
];

export const initiatedStates = [
    { key: 'Initiated', value: 'initiated' },
    { key: 'In Progress', value: 'inprogress' },
    // { key: 'Cancel', value: 'cancel' }
];

export const successStates = [
    { key: 'Successful', value: 'successful' },
    { key: 'Check In', value: 'checkin' },
    { key: 'In Progress', value: 'inprogress' },
    { key: 'Done', value: 'done' },
    // { key: 'Cancel', value: 'cancel' }
];

export const inprogressStates = [
    { key: 'In Progress', value: 'inprogress' },
    { key: 'Done', value: 'done' },
    // { key: 'Cancel', value: 'cancel' }
];

export const cancelState = [
    { key: 'Cancel', value: 'cancel' }
];

export const doneState = [
    { key: 'Done', value: 'done' }
];

export const holdingStates = [
    { key: 'Holding', value: 'holding' },
    // { key: 'Cancel', value: 'cancel' }
];

export const addonBookingState = [
    { key: 'Done', value: 'done' },
    // { key: 'Cancel', value: 'cancel' }
];

export const serviceTaxType = [
    { key: 'Booking Total', value: 'book_total' },
    { key: 'Booking Quantity', value: 'book_quantity' },
    { key: 'Item Quantity', value: 'item_quantity' }
];

export const serviceTaxOptions = [
    { name: 'Base Total', value: 'base_total' },
    { name: 'Total', value: 'total' },
    { name: 'Taxes & Charges', value: 'tax' }
];

export const buyNowFrequencyOptions = [
    { name: 'Price per game', value: 'PER_GAME' },
    { name: 'Price per hour', value: 'PER_HOUR' },
    { name: 'Price per person', value: 'PER_PERSON' }
];

export const planTabs = [
    { label: 'Buy Now', value: 'BUY_NOW' },
    { label: 'Party & Events', value: 'PARTY_EVENT' }
];

export const bookingFilters = [
    { value: 'All', label: 'All' },
    // { value: 'pending', label: 'Pending' },
    // { value: 'failed', label: 'Failed' },
    { value: 'successful', label: 'Successful' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'wait', label: 'Waitlist' }
];

export const addonStates = [
    { value: 'initiated', key: 'Initiated' },
    { value: 'inprogress', key: 'In Progress' },
    { value: 'delivered', key: 'Delivered' },
    { value: 'cancelled', key: 'Cancelled' }
]

export const bookingDetailTabs = [
    { label: 'Booking Detail', value: 'detail' },
    { label: 'Transaction History', value: 'transaction' },
    { label: 'Adjustment History', value: 'adjustment' },
    { label: 'Invoice', value: 'invoice' },
    { label: 'Forms', value: 'jotform' },
];

export const giftCardDetailTabs = [
    { label: 'Booking Detail', value: 'detail' },
    { label: 'Transaction History', value: 'transaction' }
];

export const alldays = [
    { title: 'Monday', value: 'MON' },
    { title: 'Tuesday', value: 'TUE' },
    { title: 'Wednesday', value: 'WED' },
    { title: 'Thursday', value: 'THU' },
    { title: 'Friday', value: 'FRI' },
    { title: 'Saturday', value: 'SAT' },
    { title: 'Sunday', value: 'SUN' }
];

export const timeFrame = [
    { label: 'All Day', value: 'ALL' },
    { label: 'Per Hour/ Event', value: 'PER' }
];

export const timeincrements = [
    { value: 15, label: '15 minutes' },
    { value: 20, label: '20 minutes' },
    { value: 30, label: '30 minutes' },
    { value: 45, label: '45 minutes' },
    { value: 60, label: '60 minutes' },
    { value: 75, label: '75 minutes' }
];

export const timeFramesPerPerson = [
    { value: 0.5, label: '30 minutes' },
    { value: 0.75, label: '45 minutes' },
    { value: 1, label: '1 hour' },
    { value: 1.25, label: '1.25 hours' },
    { value: 1.5, label: '1.5 hours' },
    { value: 2, label: '2 hours' },
    { value: 2.5, label: '2.5 hours' },
    { value: 3, label: '3 hours' },
    { value: 3.5, label: '3.5 hours' }
];

export const hours = [
    { value: 1.0, title: '1 hour' },
    { value: 1.5, title: '1.5 hours' },
    { value: 2.0, title: '2 hours' },
    { value: 2.5, title: '2.5 hours' },
    { value: 3.0, title: '3 hours' },
    { value: 3.5, title: '3.5 hours' }
];

export const refundOptions = [
    { label: 'Cash Refund', value: 'cash' },
    { label: 'Other Refund', value: 'other' },
    { label: 'Online Refund', value: 'mppg' },
    { label: 'Hardware Refund', value: 'emv' },
    { label: 'Apple Pay Refund', value: 'applePay' },
    { label: 'Data Cap Refund', value: 'datacap' }
];

export const splitRefundOptions = [
    { label: 'Cash Refund', value: 'cash' },
    { label: 'Other Refund', value: 'other' },
    { label: 'Online Refund', value: 'mppg' },
    { label: 'Hardware Refund', value: 'emv' },
    { label: 'Apple Pay Refund', value: 'applePay' },
    { label: 'Gift Card Refund', value: 'gift' },
    { label: 'Data Cap Refund', value: 'datacap' }
];

export const payOptions = [
    // { key: "debit", label: "Debit Card" },
    // { key: "credit", label: "Credit Card" },
    { key: "cash", label: "Pay By Cash" },
    { key: "other", label: "Pay By Other" },
    { key: "mppg", label: "Pay via Credit/Debit" },
    { key: "sms", label: "Mobile Payment via SMS" },
    { key: "email", label: "Mobile Payment via Email" },
    { key: "emv", label: "Pay via Hardware Device" }
];

export const bookingStatesSummary = [
    // {key: "pending", colour: "#ff9800"},
    { key: "holding", colour: "#ffd900" },
    { key: "initiated", colour: "#ff9800" },
    { key: "successful", colour: "#7cb342" },
    { key: "check-in", colour: "#33691e" }
]

export const gameCardTimeFrame = [
    { label: 'All Day', value: 'ALL' },
    { label: 'Per Hour/ Event', value: 'PER' },
    { value: 5, label: '5 minutes' },
    { value: 10, label: '10 minutes' },
    { value: 15, label: '15 minutes' },
    { value: 20, label: '20 minutes' },
    { value: 25, label: '25 minutes' },
    { value: 30, label: '30 minutes' },
    { value: 35, label: '35 minutes' },
    { value: 40, label: '40 minutes' },
    { value: 45, label: '45 minutes' },
    { value: 50, label: '50 minutes' },
    { value: 55, label: '55 minutes' },
    { value: 60, label: '60 minutes' },
    { value: 65, label: '65 minutes' },
    { value: 70, label: '70 minutes' },
    { value: 75, label: '75 minutes' },
    { value: 80, label: '80 minutes' },
    { value: 85, label: '85 minutes' },
    { value: 90, label: '90 minutes' },
    { value: 95, label: '95 minutes' },
    { value: 100, label: '100 minutes' },
    { value: 105, label: '105 minutes' },
    { value: 110, label: '110 minutes' },
    { value: 115, label: '115 minutes' },
    { value: 120, label: '120 minutes' }
];

export const gameCardValueType = [
    { label: 'Point Value', value: 1 },
    { label: 'Dollar Value', value: 2 }
];

export const adjustmentOptions = [
    { label: "Apply Fee", value: 1 },
    { label: "Apply Discount", value: 2 }
];

export const questionPlacementOptions = [
    { label: 'Before Add-on', value: 1 },
    { label: 'After Add-on', value: 2 },
    { label: 'Admin', value: 3 },
    { label: 'External Form', value: 4 }
];

export const befQuestionTypeOptions = [
    { label: 'Guest Honor', value: 1 },
    { label: 'Guest Honor Age', value: 2 },
    { label: 'Other', value: 3 },
    { label: 'Booking Host', value: 4 },
    { label: 'Name', value: 5 },
    { label: 'Email', value: 6 },
    { label: 'Phone No', value: 7 }
];

export const aftQuestionTypeOptions = [
    { label: 'Guest Honor', value: 1 },
    { label: 'Guest Honor Age', value: 2 },
    { label: 'Other', value: 3 },
    { label: 'Booking Host', value: 4 }
];

export const adminQuestionTypeOptions = [
    { label: 'Admin Host', value: 8 }
];

export const regions = [
    { value: 'US/Pacific', label: 'US/Pacific' },
    { value: 'US/Mountain', label: 'US/Mountain' },
    { value: 'US/Central', label: 'US/Central' },
    { value: 'US/Alaska', label: 'US/Alaska' },
    { value: 'US/Eastern', label: 'US/Eastern' },
    { value: 'US/Hawaii', label: 'US/Hawaii' },
    { value: 'Asia/Kolkata', label: 'Asia/Kolkata' }
];

export const newRegions = [
    { value: 'America/Los_Angeles', label: 'US/Pacific' },
    { value: 'America/Denver', label: 'US/Mountain' },
    { value: 'America/Chicago', label: 'US/Central' },
    { value: 'America/Anchorage', label: 'US/Alaska' },
    { value: 'America/New_York', label: 'US/Eastern' },
    { value: 'Pacific/Honolulu', label: 'US/Hawaii' },
    { value: 'Asia/Kolkata', label: 'Asia/Kolkata' }
  ];
  