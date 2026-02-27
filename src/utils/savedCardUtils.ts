/**
 * Saved Card Utilities
 * Functions for checking and managing saved card options
 */

export interface SavedCardInfo {
  hasSavedCard: boolean;
  cardType?: string;      // e.g., "VISA", "MASTERCARD"
  last4?: string;         // Last 4 digits
  maskedPAN?: string;     // Full masked PAN like "VISA****1234"
  token?: string;         // Saved card token for payment
  expirationDate?: string;
}

/**
 * Parse saved card API response into SavedCardInfo format
 * 
 * API Response format:
 * {
 *   "data": {
 *     "hasCard": true,
 *     "isRecurring": true,
 *     "maskedCardNumber": "476173XXXXXX0043",
 *     "cardBrand": "VISA"
 *   },
 *   "message": "...",
 *   "status": 200
 * }
 * 
 * @param apiResponse - The API response from getSavedCard endpoint
 * @returns SavedCardInfo
 */
export const parseSavedCardResponse = (apiResponse: any): SavedCardInfo => {
  // Check if API returned valid response
  if (!apiResponse || apiResponse.status !== 200) {
    console.log('[SavedCard] Invalid API response:', apiResponse?.status);
    return { hasSavedCard: false };
  }

  // Get data from response (could be in .data or .response depending on API wrapper)
  const data = apiResponse.data || apiResponse.response?.data || apiResponse.response;
  
  if (!data) {
    console.log('[SavedCard] No data in API response');
    return { hasSavedCard: false };
  }

  // Check if card exists using hasCard flag
  if (!data.hasCard) {
    console.log('[SavedCard] No saved card found (hasCard: false)');
    return { hasSavedCard: false };
  }

  // Extract card details from response
  const cardType = data.cardBrand || data.cardType || 'CARD';
  const maskedCardNumber = data.maskedCardNumber || data.maskedPAN || '';
  // Get last 4 digits from masked card number (e.g., "476173XXXXXX0043" -> "0043")
  const last4 = maskedCardNumber.slice(-4) || '****';
  const maskedPAN = maskedCardNumber || `${cardType}****${last4}`;
  const isRecurring = data.isRecurring || false;

  console.log('[SavedCard] Parsed saved card:', { cardType, last4, maskedPAN, isRecurring });

  return {
    hasSavedCard: true,
    cardType,
    last4,
    maskedPAN,
    // Token not returned by this API - isRecurring flag is used instead
    token: isRecurring ? 'recurring' : '',
    expirationDate: data.expirationDate || ''
  };
};

/**
 * Check if saved card API should be called
 * Only call when editBooking is true OR paidAmount !== 0
 * 
 * @param editBooking - Whether this is an edit booking flow
 * @param paidAmount - Amount already paid
 * @returns boolean - Whether to fetch saved card
 */
export const shouldFetchSavedCard = (editBooking: boolean, paidAmount: number): boolean => {
  const shouldFetch = editBooking === true || paidAmount !== 0;
  console.log('[SavedCard] Should fetch saved card:', shouldFetch, '| editBooking:', editBooking, '| paidAmount:', paidAmount);
  return shouldFetch;
};

/**
 * Synchronous check for saved card availability
 * Uses booking payment details to determine if saved card exists
 * 
 * @param paymentDetails - The booking's payment details
 * @returns SavedCardInfo
 */
export const getSavedCardFromPaymentDetails = (paymentDetails: any): SavedCardInfo => {
  const transactionDetails = paymentDetails?.transactionDetails;
  const cardDetails = transactionDetails?.cardDetails;
  
  if (cardDetails?.maskedPAN && transactionDetails?.token) {
    return {
      hasSavedCard: true,
      cardType: cardDetails.cardType || 'CARD',
      last4: cardDetails.maskedPAN?.slice(-4) || '****',
      maskedPAN: cardDetails.maskedPAN,
      token: transactionDetails.token,
      expirationDate: cardDetails.expirationDate
    };
  }

  return { hasSavedCard: false };
};
