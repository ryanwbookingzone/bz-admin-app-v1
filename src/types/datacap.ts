/**
 * Datacap Payment Gateway Types
 * These types are used for frontend-to-backend communication
 * The backend handles all direct Datacap API calls
 */

// Card data collected from user input
export interface DatacapCardData {
  cardNumber: string;       // Card number (PAN)
  expirationMonth: string;  // MM format (01-12)
  expirationYear: string;   // YYYY format (e.g., "2031")
  cvv: string;              // CVV/CVC (3-4 digits)
  zip?: string;         // ZIP code (5 digits)
  billingAddress?: any;     // Billing address (optional)
}

// Datacap-specific body sent to backend
export interface DatacapBody {
  isSandbox?: boolean;
  businessId: string;
  outletId: string;
  bookingId: string;
  amount: string;           // Amount as string
  tagId: string;            // 'ce' (CenterEdge) or 'rc' (ReserveCloud)
  cardNumber: string;
  expirationMonth: string;
  expirationYear: string;
  cvv: string;
}

// Card metadata for display/storage
export interface DatacapCardMetaData {
  brand: string;            // VISA, MASTERCARD, etc.
  last4: string;            // Last 4 digits
  expiration: string;       // Expiration display
}

// Transaction details structure
export interface DatacapTransactionInfo {
  transactionId: string;
  authCode: string;
  refNo: string;
  amount: string;
  authorized: string;
}

// Extra info response structure
export interface DatacapExtraInfoResp {
  cardDetails: DatacapCardData;
  cardMetaData: DatacapCardMetaData;
  transactionDetails: DatacapTransactionInfo;
  type: string;             // 'card'
  paymentGateway: string;   // 'datacap'
  amount: number;
  bookingId: string;
  outletId: string;
}

// Extra info in payment payload
export interface DatacapExtraInfo {
  custId: string;
  itemId: string;
  resp: DatacapExtraInfoResp;
  isGiftCardApplied: boolean;
}

// Transaction details stored in bData
export interface DatacapBDataTransactionDetails {
  customerTransId: string;
  transactionId: string;
  custId: string;
  magTransID: string;
  datacapTransId: string;
  authCode: string;
  refNo: string;
  paymentGateway: string;   // 'datacap'
}

// Deposit details in bData
export interface DatacapBDataDepositDetails {
  upfrontDepositAmount: number;
  upfrontDepositSymbol: string;
  upfrontDepositStatus: boolean;
  period: string;
  refundAmount: string;
  refundStatus: boolean;
  refundSymbol: string;
  refundType: string;
  timeAdvanceValue: string;
}

// Deposit amounts in bData
export interface DatacapBDataDepositAmounts {
  dealAmount: number;
  dealTax: number;
  addonAmount: number;
  addonTax: number;
  baseWTaxTotal: number;
  baseWTaxWAddonTotal: number;
  baseAddonTotal: number;
  baseTotal: number;
  totalAddon: number;
  totalWTaxWAddon: number;
  addonTotal: number;
  totalWTax: number;
  total: number;
  grandTotal: number;
  grandTotalWAddon: number;
  tax: number;
  refundableAmount: number;
  balance: number;
  upfront: number;
  paymentAmount: number;
  paidAmount: number;
  poolAmount: number;
  isSplitBalance: boolean;
  grandTotalWAddonWTip: number;
  bookingTotal: number;
  displayTotal: number;
}

// bData item structure
export interface DatacapBDataItem {
  paymentMethod: string;    // 'datacap'
  transactionDetails: DatacapBDataTransactionDetails;
  depositDetails: DatacapBDataDepositDetails;
  depositAmounts: DatacapBDataDepositAmounts;
  status: boolean;
  paymentType: string;      // 'partial' | 'full'
  source: string;           // 'pwa' | 'frontDesk'
  processingFeeDetails: any;
  addon: {
    subTotal: number;
    tax: number;
    total: number;
  };
  itemId: string;
  paymentId: string;
}

// Full payment request payload to YOUR backend
export interface DatacapPaymentPayload {
  fromPWA?: boolean;
  encryptedCredentials: string;   // Base64 encoded credentials
  paymentType: string;            // 'card'
  cardToken: string;              // Empty for new card
  magTranID: string;              // Empty for new card
  applePayToken: string;
  googlePayToken: string;
  amount: number;
  custId: string;
  custName: string;
  businessId: string;
  bData: DatacapBDataItem[];
  appType: string;
  extraInfo: DatacapExtraInfo;
  isGiftCardApplied: boolean;
  tipPayment: boolean;
  splitCustData: any;
  paymentDeclined: boolean;
  paymentGateway: string;         // 'datacap'
  billingAddress: any;
  dcapbody: DatacapBody;
}

// Response from YOUR backend after Datacap payment processing
export interface DatacapPaymentResponse {
  status: number;
  message: string;
  response?: {
    paymentStatus: boolean;
    customerTransId: string;
    transactionId: string;
    magTransID?: string;
    datacapTransId?: string;
    authCode?: string;
    refNo?: string;
  };
  data?: any;
}

// Transaction details stored in booking after successful Datacap payment
export interface DatacapStoredTransactionDetails {
  transactionId: string;
  customerTransId: string;
  authCode: string;
  refNo: string;
  datacapTransId: string;
  token: string;
  cardDetails: {
    brand: string;
    maskedPAN: string;
    expirationDate?: string;
  };
  type: string;                   // 'datacap'
  paymentGateway: string;         // 'datacap'
}

// Payment gateway type for feature flag
export type PaymentGatewayType = 'magensa' | 'datacap';
