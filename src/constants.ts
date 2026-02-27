export const THEMES = {
  LIGHT: 'LIGHT',
  DARK: 'DARK',
  NATURE: 'NATURE'
};

export const ROLES = {
  business: 'BIZ',
  admin: 'ADM',
  manager: 'MGR'
}

export const defaultRegion = 'US/Eastern';

export const defaultName = {
  slot: 'Slot',
  guest: 'Guest',
  event: 'Event',
  hour: 'Hour',
  package: 'Package',
  additional: 'Additional Guest',
  hours: 'PER_HOUR',
  game: 'PER_GAME',
  person: 'PER_PERSON',
  block: 'block',
  multiBlock: 'multi-block',
  booking: 'BOOKING ITEM'
}

export const addonStatus = {
  initiated: 'initiated',
  inprogress: 'inprogress',
  delivered: 'delivered',
  cancelled: 'cancelled'
}

export const externalPalette = {
  highlightDark: '#3d4b5c',
  highlightLight: '#E6F1FF',
  textWait: '#020202',
  pending: '#ff9800',
}

export const additionalGuestData = {
  currencySymbol: "$",
  guest: "Additional Guest",
  items: [],
  price: 15,
  tax: ""
}

export const amountKeys = {
  itemTotal: 'itemTotal',
  taxTotal: 'tax',
  grandTotal: 'grand',
  upfrontTotal: 'upfront',
  balanceTotal: 'balance',
  refundableAmount: 'refund',
  paidAmount: 'paidAmount',
  dealTotal: 'dealAmount',
  gcTotal: 'gcTotal',
  tip: 'tip',
  adjustment: 'adjustment'
};

export const amountType = {
  1: 'flat',
  2: 'perc'
}

// Payment Gateway Types - for switching between Magensa and Datacap
export const PaymentGateway = {
  MAGENSA: 'magensa',
  DATACAP: 'datacap'
} as const;

// Datacap Return Codes
export const DatacapReturnCodes = {
  SUCCESS: '000',
  DECLINED: '001',
  REFERRAL: '002',
  INVALID_MERCHANT: '003',
  PICK_UP_CARD: '004',
  COMMUNICATION_ERROR: '005',
  VALIDATION_ERROR: '006',
  TOKEN_ERROR: '007'
} as const;

export const bookingStatusList = {
  initiated: 'initiated',
  success: 'successful',
  inProgress: 'inprogress',
  cancel: 'cancelled',
  done: 'done',
  pending: 'pending',
  holding: 'holding',
  wait: 'wait'
}

export const bookingStatusColor = {
  initiated: '#ff9800',
  success: '#7cb342',
  pending: '#ff9800',
  holding: '#ffd900'
}

export const paymentType = {
  full: 'full',
  partial: 'partial'
}

export const addOnStatusType = {
  itemStatus: 'itemStatus',
  forAllPlanStatus: 'forAllPlanStatus'
}

export const defaultGC = {
  isGCApplied: false,
  gcCode: "",
  redeemAmount: 0,
  isValid: false,
  isError: false,
  details: {},
  availableBalance: '',
  isCurrentlyApplied: false,
  isApplyingGC: false
};

export const upfrontType = {
  1: 'flat',
  2: 'perc',
  3: 'partial',
  4: 'full'
}

export const scheduleType = {
  single: 'singleDates',
  date: 'dateRange'
}

export const deploymentTime = 1684235250000;
// export const deploymentTime = 1688614359000; //prod 

export const perPersonLabel = {
  '0.5': '30 minutes',
  '0.75': '45 minutes',
  '1': '1 hour',
  '1.25': '1.25 hours',
  '1.5': '1.5 hours',
  '2': '2 hours',
  '2.5': '2.5 hours',
  '3': '3 hours',
  '3.5': '3.5 hours'
};

export const perPersonLa = {
  '0.5': '30 min',
  '0.75': '45 min'
};

export const serviceItemTypes = {
  GC: 'GIFT_CARD',
  BN: 'BUY_NOW'
};

export var phoneRegex = /^\(?(\d{3})\)?[- ]?(\d{3})[- ]?(\d{4})$/;

export const emailRegex = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

export const questionsInt = {
  "1": 1,
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 7,
  "8": 8
};

export const sidebarSource = {
  calendar: 'calendar',
  list: 'reservationList'
}

export const splitConstData = {
  "data": {
      "bookingId": "_5w7qSQTCg",
      "itemId": "bz-1af20767-1cd3-4a62-a320-8ff89a846cc5",
      "outletId": "bz-8e9dadd3-f9ff-4ad4-af41-86b06606a2ea",
      "provider": "APP",
      "splitPayments": [
        {
          "entityType": "TRANSACTION",
          "splitAmt": 82.26,
          "transId": "akM0bRzY1V",
          "splitPayment": true,
          "status": false,
          "itemId": "bz-1af20767-1cd3-4a62-a320-8ff89a846cc5",
          "customerDetails": {
              "name": "a2",
              "phone": "1234567890",
              "email": ""
          },
          "desc": "test",
          "bookingId": "_5w7qSQTCg",
          "paymentStatus": 1,
          "upFrontSplit": false,
          "amount": 132.26,
          "outletId": "bz-8e9dadd3-f9ff-4ad4-af41-86b06606a2ea",
          "provider": "APP",
          "submit": null,
          "splitId": "tRtR7vD-qF"
      },
      {
          "entityType": "TRANSACTION",
          "splitAmt": 50,
          "splitPayment": true,
          "transId": "2MIPd9o_Gm",
          "status": false,
          "customerDetails": {
              "name": "a1",
              "phone": "1234567890",
              "email": ""
          },
          "itemId": "bz-1af20767-1cd3-4a62-a320-8ff89a846cc5",
          "transactionDetails": [
              {
                  "transactionType": "pay",
                  "customerTransId": "",
                  "arqcData": "",
                  "amount": 50,
                  "createdDate": 1717399544862,
                  "poolAmount": 50,
                  "receiptNo": "",
                  "type": "cash",
                  "receiptId": "GQIGW07ukS",
                  "transactionId": "",
                  "status": true
              }
          ],
          "yearMonth": "20240603",
          "lastCardDetails": {},
          "desc": "test",
          "bookingId": "_5w7qSQTCg",
          "paymentStatus": 2,
          "upFrontSplit": false,
          "amount": 132.26,
          "outletId": "bz-8e9dadd3-f9ff-4ad4-af41-86b06606a2ea",
          "provider": "APP",
          "splitId": "tRtR7vD-qF",
          "submit": null,
          "refundableAmount": 0
      }
      ]
  },
  "message": "Split payments have been fetched successfully.",
  "status": 200
}

export const splitData = {
  data: {
    bookingId: "7G5Tg3hj9J",
    itemId: "bz-b7de6427-e927-4678-8966-52f65bca4190",
    outletId: "bz-06db6722-7b6a-4606-9fcc-10ee117c99b3",
    splitPayments: [
      {
        splitId: "Zj1IhZ6ScO",
        paymentStatus: 1,
        payments: [
          {
            entityType: "TRANSACTION",
            splitPayment: true,
            transId: "PXn5mw0VZc",
            status: false,
            customerDetails: {
              name: "John Doe",
              phone: "0000000000",
              email: "brijesh@yopmail.com"
            },
            yearMonth: "20240530",
            lastCardDetails: {
              cardDetails: {
                maskedPAN: "424242******4242",
                expirationDate: "3211",
                billingZip: null
              },
              token: "FA8201A0DFE0012435633164396531652D383765382D346364392D616134322D643863353933663064646466DFE00205312E352E30DFE0041B323032372D30352D32395430303A30303A30302E30303030303030DFE0050450726F64DFE0061C323032342D30352D32395430383A30353A30342E373739323031345ADFE0070A45583836373534393435DFE0080731303036373333DFE0092465333336313065382D333838662D343237622D386566642D333261363563316633303436DFE0113817A27AF596FB329E06FA65F618B327412A3840B1EC6DFA9E0BEC2B4298B0EF2F52E660620DEFE0B1A587675FE99AB7C9F6A4652393C8EEF0DFE0120A9014910000001D5A4011DFE014023530DFE0212E5445436F6E6E6563742D65643733366463352D653265612D343938652D383732352D313331333633313632666364DFE0250135DFE026387B224D61736B656450414E223A223432343234322A2A2A2A2A2A34323432222C2245787069726174696F6E44617465223A2233323131227DDFE00320B3D034F047EF22DA80BBCEE44E6E2C8EC4E6CB052EC12F41DC334FA27ED3A959"
            },
            paymentStatus: 2,
            provider: "APP",
            submit: null,
            refundableAmount: 0,
            splitAmt: 26.35,
            itemId: "bz-b7de6427-e927-4678-8966-52f65bca4190",
            transactionDetails: [
              {
                customerTransId: "e33610e8-388f-427b-8efd-32a65c1f3046",
                amount: 26.35,
                poolAmount: 26.35,
                type: "mppg",
                transactionId: "014150312618177TA  ",
                token: "FA8201A0DFE0012435633164396531652D383765382D346364392D616134322D643863353933663064646466DFE00205312E352E30DFE0041B323032372D30352D32395430303A30303A30302E30303030303030DFE0050450726F64DFE0061C323032342D30352D32395430383A30353A30342E373739323031345ADFE0070A45583836373534393435DFE0080731303036373333DFE0092465333336313065382D333838662D343237622D386566642D333261363563316633303436DFE0113817A27AF596FB329E06FA65F618B327412A3840B1EC6DFA9E0BEC2B4298B0EF2F52E660620DEFE0B1A587675FE99AB7C9F6A4652393C8EEF0DFE0120A9014910000001D5A4011DFE014023530DFE0212E5445436F6E6E6563742D65643733366463352D653265612D343938652D383732352D313331333633313632666364DFE0250135DFE026387B224D61736B656450414E223A223432343234322A2A2A2A2A2A34323432222C2245787069726174696F6E44617465223A2233323131227DDFE00320B3D034F047EF22DA80BBCEE44E6E2C8EC4E6CB052EC12F41DC334FA27ED3A959",
                transactionType: "pay",
                arqcData: "",
                createdDate: 1716969914616,
                cardDetails: {
                  maskedPAN: "424242******4242",
                  expirationDate: "3211",
                  billingZip: null
                },
                magTransID: "604df94e-f881-4081-a649-c8c6997f7051",
                receiptId: "0gMftXSKv-",
                authentication: {
                  Username: "MAG336845187",
                  CustomerCode: "SG37734454",
                  Password: "B4s@Kt!Sb#WVd5"
                },
                "status": true
              }
            ],
            desc: "test",
            bookingId: "7G5Tg3hj9J",
            upFrontSplit: false,
            tip: 10,
            amount: 42.7,
            outletId: "bz-06db6722-7b6a-4606-9fcc-10ee117c99b3",
            paymentMethod: "",
            splitId: "Zj1IhZ6ScO",
            prevSplitAmt: 16.35
          },
          {
            entityType: "TRANSACTION",
            splitAmt: 16.35,
            splitPayment: true,
            transId: "OfZlnA2F3x",
            status: false,
            customerDetails: {
              name: "Brijesh Chavda",
              phone: "0000000000",
              email: "brijesh@yopmail.com"
            },
            itemId: "bz-b7de6427-e927-4678-8966-52f65bca4190",
            desc: "test",
            bookingId: "7G5Tg3hj9J",
            paymentStatus: 1,
            upFrontSplit: false,
            amount: 42.7,
            outletId: "bz-06db6722-7b6a-4606-9fcc-10ee117c99b3",
            paymentMethod: "",
            provider: "APP",
            splitId: "Zj1IhZ6ScO",
            submit: null
          }
        ]
      }
    ]
  },
  message: "Split payments have been fetched successfully.",
  status: 200
}
