import React, { FC, useState, useCallback } from 'react';
import { Box, Grid, TextField, Typography, InputAdornment, Button } from '@material-ui/core';
import { LoadingButton } from '@material-ui/lab';
import CreditCardIcon from '@material-ui/icons/CreditCard';
import LockIcon from '@material-ui/icons/Lock';
import { DatacapCardData } from 'src/types/datacap';

// Card brand logo components - Based on official brand guidelines
// Visa: https://merchantsignage.visa.com/brandguidelines
// Mastercard: https://www.mastercard.us/content/brandcenter/standard-mastercard/en/download-artwork.html
// AMEX: https://www.americanexpress.com/en-ca/business/merchant/supplies/details/?pid=ECA31

const VisaLogo: FC<{ size?: number }> = ({ size = 32 }) => (
  <svg width={size * 2.2} height={size} viewBox="0 0 1000 324" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible' }}>
    <path d="M651.19.5c-70.93 0-134.32 36.76-134.32 104.69 0 77.9 112.42 83.28 112.42 122.42 0 16.48-18.88 31.23-51.14 31.23-45.59 0-79.76-20.72-79.76-20.72l-14.14 66.08s37.33 16.3 88.42 16.3c78.52 0 136.32-38.22 136.32-106.63 0-82.32-113.47-87.13-113.47-122.87 0-12.91 15.81-27.05 48.52-27.05 36.14 0 65.78 14.87 65.78 14.87l13.89-63.81S689.35.5 651.19.5zM2.22 5.49L.5 15.49s29.84 5.38 56.72 16.14c34.61 12.49 37.07 19.76 42.9 42.35l63.51 244.52h85.14L379.93 5.49h-84.98l-84.39 213.19-34.12-180.51c-3.11-20.39-19.11-32.68-38.69-32.68H2.22zm411.87 0L348.22 318.5h81.05l65.83-313.01h-81.01zm451.58 0c-19.65 0-29.92 10.37-37.52 28.56l-118.67 284.45h84.98l16.63-46.56h103.94l9.89 46.56h74.97L934.13 5.49h-68.46zm11.62 84.58l24.88 117.06h-67.4l42.52-117.06z" fill="#1434CB"/>
  </svg>
);

const MastercardLogo: FC<{ size?: number }> = ({ size = 32 }) => (
  <svg width={size * 1.5} height={size} viewBox="0 0 152 108" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible' }}>
    <circle cx="54" cy="54" r="43" fill="#EB001B"/>
    <circle cx="98" cy="54" r="43" fill="#F79E1B"/>
    <path d="M76 17.4c-11.3 9.2-18.5 23.2-18.5 38.6s7.2 29.4 18.5 38.6c11.3-9.2 18.5-23.2 18.5-38.6s-7.2-29.4-18.5-38.6z" fill="#FF5F00"/>
  </svg>
);

const AmexLogo: FC<{ size?: number }> = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 288 288" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible' }}>
    <polygon fill="#fff" points="262.14 262.41 144.83 262.41 25.86 262.41 25.86 142.89 25.86 25.59 143.17 25.59 262.14 25.59 262.14 144 262.14 262.41"/>
    <path fill="#006fcf" d="M262.14,262.41v-37.63h-28.77l-14.94-16.05-14.94,16.05h-94.07v-75.81h-30.43l37.63-85.21h37.07l12.73,29.33v-29.33h44.82l7.75,22.13,7.75-22.13h34.86V25.59H25.86v236.83h236.27ZM238.34,215.38h23.79l-31.54-33.2,31.54-32.65h-23.24l-19.37,21.03-19.37-21.03h-23.79l30.99,33.2-30.99,33.2h23.24l19.37-21.58,19.37,21.03h0ZM243.88,182.18l18.26,19.37v-38.73l-18.26,19.37h0ZM138.19,199.89v-10.51h37.63v-14.94h-37.63v-10.51h38.18v-15.49h-55.89v66.4h56.44v-15.49h-38.73v.55ZM244.43,139.57h17.71v-66.4h-27.67l-14.94,41.5-14.94-41.5h-28.22v66.4h17.71v-46.48l17.15,46.48h16.05l17.15-46.48v46.48h0ZM156.45,139.57h20.47l-29.33-66.4h-23.24l-29.33,66.4h19.92l5.53-13.28h30.43l5.53,13.28h0ZM144.28,111.35h-17.71l8.85-21.58,8.85,21.58h0Z"/>
  </svg>
);

// Discover logo - Only used in card input field, NOT in accepted cards display
const DiscoverLogo: FC<{ size?: number }> = ({ size = 32 }) => (
  <svg width={size * 2.5} height={size} viewBox="0 0 780 500" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible' }}>
    <rect width="780" height="500" rx="40" fill="#fff" stroke="#ddd" strokeWidth="1"/>
    <rect y="310" width="780" height="190" rx="0" fill="#F47216"/>
    <ellipse cx="500" cy="310" rx="90" ry="70" fill="#F47216"/>
    <text x="250" y="200" fill="#000" fontSize="80" fontFamily="Arial, sans-serif" fontWeight="bold">DISCOVER</text>
  </svg>
);

// Accepted Cards Component - Shows Visa, Mastercard, AMEX (NO Discover per brand guidelines)
const AcceptedCardsDisplay: FC = () => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, py: 1 }}>
    <VisaLogo size={24} />
    <MastercardLogo size={24} />
    <AmexLogo size={28} />
  </Box>
);

interface DatacapCardFormProps {
  amount: number;
  isLoading: boolean;
  onSubmit: (cardData: DatacapCardData, amount?: number) => void;
  showZipCode?: boolean;
  disabled?: boolean;
  showSavedCardOption?: boolean;
  onUseSavedCard?: () => void;
}

const DatacapCardForm: FC<DatacapCardFormProps> = ({
  amount,
  isLoading,
  onSubmit,
  showZipCode,
  disabled = false,
  showSavedCardOption = false,
  onUseSavedCard
}) => {
  const [cardNumber, setCardNumber] = useState<string>('');
  const [expiry, setExpiry] = useState<string>('');
  const [cvv, setCvv] = useState<string>('');
  const [zipCode, setZipCode] = useState<string>('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  console.log('showZipCode datacapcardform',showZipCode);
  console.log('zipCode datacapcardform', zipCode);

  // Format card number with spaces
  const formatCardNumber = useCallback((value: string): string => {
    const cleaned = value.replace(/\D/g, '');
    const limited = cleaned.substring(0, 16);
    const formatted = limited.replace(/(\d{4})(?=\d)/g, '$1 ');
    return formatted;
  }, []);

  // Format expiry as MM/YY
  const formatExpiry = useCallback((value: string): string => {
    const cleaned = value.replace(/\D/g, '');
    const limited = cleaned.substring(0, 4);
    if (limited.length >= 2) {
      return `${limited.substring(0, 2)}/${limited.substring(2)}`;
    }
    return limited;
  }, []);

  // Handle card number change
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    setCardNumber(formatted);
    if (errors.cardNumber) {
      setErrors(prev => ({ ...prev, cardNumber: '' }));
    }
  };

  // Handle expiry change (MM/YY format)
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^\d/]/g, '');
    // Allow backspace to work properly
    if (value.length < expiry.length) {
      setExpiry(value.replace('/', ''));
    } else {
      const formatted = formatExpiry(value);
      setExpiry(formatted);
    }
    if (errors.expiry) {
      setErrors(prev => ({ ...prev, expiry: '' }));
    }
  };

  // Handle CVV change
  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 4);
    setCvv(value);
    if (errors.cvv) {
      setErrors(prev => ({ ...prev, cvv: '' }));
    }
  };

  // Handle ZIP code change
  const handleZipCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 5);
    setZipCode(value);
    if (errors.zipCode) {
      setErrors(prev => ({ ...prev, zipCode: '' }));
    }
  };

  // Validate form fields
  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    
    const cleanedCardNumber = cardNumber.replace(/\s/g, '');
    if (!cleanedCardNumber || cleanedCardNumber.length < 15) {
      newErrors.cardNumber = 'Enter valid card number';
    }

    const expiryParts = expiry.split('/');
    const expMonth = expiryParts[0] || '';
    const expYear = expiryParts[1] || '';

    if (!expMonth || parseInt(expMonth) < 1 || parseInt(expMonth) > 12) {
      newErrors.expiry = 'Invalid';
    } else if (!expYear || expYear.length < 2) {
      newErrors.expiry = 'Invalid';
    } else {
      // Check if card is expired
      const currentYear = new Date().getFullYear() % 100;
      const currentMonth = new Date().getMonth() + 1;
      const expYearNum = parseInt(expYear);
      const expMonthNum = parseInt(expMonth);
      
      if (expYearNum < currentYear || (expYearNum === currentYear && expMonthNum < currentMonth)) {
        newErrors.expiry = 'Expired';
      }
    }

    if (!cvv || cvv.length < 3) {
      newErrors.cvv = 'Invalid';
    }

    if (showZipCode && (!zipCode || zipCode.length < 5)) {
      newErrors.zipCode = 'Required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = () => {
    if (!validateForm()) {
      return;
    }

    const expiryParts = expiry.split('/');
    const expMonth = expiryParts[0] || '';
    const expYear = expiryParts[1] || '';

    const cardData: DatacapCardData = {
      cardNumber: cardNumber.replace(/\s/g, ''),
      expirationMonth: expMonth.padStart(2, '0'),
      expirationYear: `20${expYear}`,
      cvv: cvv,
      zip: zipCode
    };

    // Pass amount directly to avoid stale closure issues
    onSubmit(cardData, amount);
  };

  // Detect card type for display
  const getCardType = (): string => {
    const cleanedNumber = cardNumber.replace(/\s/g, '');
    if (cleanedNumber.startsWith('4')) return 'visa';
    if (/^5[1-5]/.test(cleanedNumber) || /^2[2-7]/.test(cleanedNumber)) return 'mastercard';
    if (/^3[47]/.test(cleanedNumber)) return 'amex';
    if (/^6(?:011|5)/.test(cleanedNumber)) return 'discover';
    return '';
  };

  // Render card logo based on detected type
  const renderCardLogo = () => {
    const cardType = getCardType();
    switch (cardType) {
      case 'visa':
        return <VisaLogo size={40} />;
      case 'mastercard':
        return <MastercardLogo size={40} />;
      case 'amex':
        return <AmexLogo size={40} />;
      case 'discover':
        return <DiscoverLogo size={40} />;
      default:
        return null;
    }
  };

  const cardType = getCardType();

  // Check if all required fields are filled for shimmer animation
  const isFormComplete = (): boolean => {
    const cleanedCardNumber = cardNumber.replace(/\s/g, '');
    const expiryParts = expiry.split('/');
    const expMonth = expiryParts[0] || '';
    const expYear = expiryParts[1] || '';
    
    return (
      cleanedCardNumber.length >= 15 &&
      expMonth.length === 2 &&
      expYear.length === 2 &&
      cvv.length >= 3
    );
  };

  const formComplete = isFormComplete();

  // Highlight color from theme
  const highlightBg = '#3d4b5c';

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Highlighted Form Area */}
      <Box
        sx={{
          backgroundColor: highlightBg,
          borderRadius: 1,
          p: 2,
          mb: 2
        }}
      >
        {/* Amount Display */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
          <Typography variant="subtitle1" color="textSecondary">
            Amount
          </Typography>
          <Typography variant="h5" color="primary" sx={{ fontWeight: 600 }}>
            ${amount.toFixed(2)}
          </Typography>
        </Box>

        {/* Security notice - right below amount */}
        {/* <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
          <LockIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
          <Typography variant="caption" color="textSecondary">
            Your payment information is secure
          </Typography>
        </Box> */}

        {/* Accepted Cards Display - Visa, Mastercard, AMEX */}
        <AcceptedCardsDisplay />

        <Grid container spacing={2}>
          {/* Card Number - Full width */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Card Number"
              value={cardNumber}
              onChange={handleCardNumberChange}
              error={!!errors.cardNumber}
              helperText={errors.cardNumber}
              disabled={disabled || isLoading}
              placeholder="1234 5678 9012 3456"
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CreditCardIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: cardType ? (
                  <InputAdornment position="end">
                    {renderCardLogo()}
                  </InputAdornment>
                ) : null
              }}
              inputProps={{
                'aria-label': 'Card number',
                autoComplete: 'cc-number',
                inputMode: 'numeric'
              }}
            />
          </Grid>

          {/* Expiry MM/YY */}
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="Expiry (MM/YY)"
              value={expiry}
              onChange={handleExpiryChange}
              error={!!errors.expiry}
              helperText={errors.expiry}
              disabled={disabled || isLoading}
              placeholder="MM/YY"
              variant="outlined"
              inputProps={{
                'aria-label': 'Expiration date',
                autoComplete: 'cc-exp',
                inputMode: 'numeric',
                maxLength: 5
              }}
            />
          </Grid>

          {/* CVV */}
          <Grid item xs={6}>
            <TextField
              fullWidth
              label="CVV"
              type="password"
              value={cvv}
              onChange={handleCvvChange}
              error={!!errors.cvv}
              helperText={errors.cvv}
              disabled={disabled || isLoading}
              placeholder="***"
              variant="outlined"
              inputProps={{
                'aria-label': 'CVV security code',
                autoComplete: 'cc-csc',
                inputMode: 'numeric',
                maxLength: 4
              }}
            />
          </Grid>

          {/* ZIP Code (optional) */}
          {showZipCode && (
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="ZIP Code"
                value={zipCode}
                onChange={handleZipCodeChange}
                error={!!errors.zipCode}
                helperText={errors.zipCode}
                disabled={disabled || isLoading}
                placeholder="12345"
                variant="outlined"
                inputProps={{
                  'aria-label': 'Billing ZIP code',
                  autoComplete: 'postal-code',
                  inputMode: 'numeric',
                  maxLength: 5
                }}
              />
            </Grid>
          )}
        </Grid>
      </Box>

      {/* Spacer to push button to bottom */}
      <Box sx={{ flexGrow: 1 }} />

      {/* Use saved card option - above button */}
      {showSavedCardOption && onUseSavedCard && (
        <Box sx={{ textAlign: 'center', mb: 1.5 }}>
          <Typography
            variant="body2"
            color="primary"
            sx={{ 
              cursor: 'pointer', 
              textDecoration: 'underline',
              '&:hover': { opacity: 0.8 }
            }}
            onClick={onUseSavedCard}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onUseSavedCard();
              }
            }}
          >
            Use saved card instead
          </Typography>
        </Box>
      )}

      {/* Submit Button - stuck to bottom with shimmer when form is complete */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 1,
          ...(formComplete && !isLoading && {
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: '-100%',
              width: '100%',
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
              animation: 'buttonShimmer 2s infinite',
              zIndex: 1,
              pointerEvents: 'none'
            },
            '@keyframes buttonShimmer': {
              '0%': { left: '-100%' },
              '100%': { left: '100%' }
            }
          })
        }}
      >
        <LoadingButton
          fullWidth
          color="primary"
          variant="contained"
          size="large"
          onClick={handleSubmit}
          pending={isLoading}
          disabled={disabled}
          type="button"
          aria-label={`Pay $${amount.toFixed(2)}`}
          sx={{ position: 'relative', zIndex: 0 }}
        >
          {`Pay $${amount.toFixed(2)}`}
        </LoadingButton>
      </Box>
    </Box>
  );
};

// Helper function to get card brand from card type string
const getCardBrandFromType = (cardType: string): string => {
  const type = cardType?.toUpperCase() || '';
  if (type.includes('VISA')) return 'visa';
  if (type.includes('MASTER') || type.includes('MC')) return 'mastercard';
  if (type.includes('AMEX') || type.includes('AMERICAN')) return 'amex';
  if (type.includes('DISCOVER') || type.includes('DISC')) return 'discover';
  return 'unknown';
};

// Render card logo by brand name
const renderCardLogoByBrand = (brand: string, size: number = 48) => {
  const brandLower = brand?.toLowerCase() || '';
  if (brandLower.includes('visa')) return <VisaLogo size={size} />;
  if (brandLower.includes('master') || brandLower === 'mc') return <MastercardLogo size={size} />;
  if (brandLower.includes('amex') || brandLower.includes('american')) return <AmexLogo size={size} />;
  if (brandLower.includes('discover') || brandLower === 'disc') return <DiscoverLogo size={size} />;
  return <CreditCardIcon sx={{ fontSize: size }} />;
};

/**
 * SavedCardButton Component
 * Displays a saved card with brand logo and last 4 digits
 * User can click to pay with saved card or choose to enter new card
 */
interface SavedCardButtonProps {
  cardType: string;  // e.g., "VISA", "MASTERCARD"
  last4: string;     // Last 4 digits of card
  maskedPAN?: string; // Full masked PAN like "VISA****1234"
  amount: number;
  isLoading: boolean;
  onPayWithSavedCard: () => void;
  onUseNewCard: () => void;
}

export const SavedCardButton: FC<SavedCardButtonProps> = ({
  cardType,
  last4,
  maskedPAN,
  amount,
  isLoading,
  onPayWithSavedCard,
  onUseNewCard
}) => {
  // Extract last 4 from maskedPAN if not provided directly
  const displayLast4 = last4 || maskedPAN?.slice(-4) || '****';
  const displayBrand = cardType || maskedPAN?.split('*')[0] || 'Card';

  // Highlight color from theme
  const highlightBg = '#3d4b5c';

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Highlighted Options Area */}
      <Box
        sx={{
          backgroundColor: highlightBg,
          borderRadius: 1,
          p: 2,
          mb: 2
        }}
      >
        {/* Amount Display */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
          <Typography variant="subtitle1" color="textSecondary">
            Amount
          </Typography>
          <Typography variant="h5" color="primary" sx={{ fontWeight: 600 }}>
            ${amount.toFixed(2)}
          </Typography>
        </Box>

        {/* Security notice - right below amount */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
          <LockIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
          <Typography variant="caption" color="textSecondary">
            Your payment information is secure
          </Typography>
        </Box>

        {/* Pay with New Card Option */}
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'rgba(255, 255, 255, 0.3)',
            borderRadius: 1,
            p: 2,
            cursor: isLoading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            minHeight: 64,
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            '&:hover': {
              borderColor: 'primary.main',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
            }
          }}
          onClick={!isLoading ? onUseNewCard : undefined}
          role="button"
          tabIndex={0}
          aria-label="Pay with new card"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (!isLoading) onUseNewCard();
            }
          }}
        >
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: 'action.selected',
            borderRadius: 1,
            p: 1,
            minWidth: 44,
            minHeight: 44
          }}>
            <CreditCardIcon sx={{ fontSize: 24, color: 'primary.main' }} />
          </Box>
          <Box>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              Enter Card Manually
            </Typography>
            <Typography variant="caption" color="textSecondary">
              Pay with a new card
            </Typography>
          </Box>
        </Box>

        {/* Divider */}
        <Box sx={{ display: 'flex', alignItems: 'center', my: 2 }}>
          <Box sx={{ flex: 1, height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />
          <Typography variant="body2" sx={{ px: 2, color: 'rgba(255, 255, 255, 0.6)' }}>
            OR
          </Typography>
          <Box sx={{ flex: 1, height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.2)' }} />
        </Box>

        {/* Saved Card Display - credit card style with sharp edges */}
        <Box
          sx={{
            border: '1px solid',
            borderColor: 'primary.main',
            borderRadius: 1,
            px: 2,
            py: 1.5,
            cursor: isLoading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            minHeight: 56,
            backgroundColor: 'rgba(255, 255, 255, 0.03)',
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              borderColor: 'primary.light',
            }
          }}
          onClick={!isLoading ? onPayWithSavedCard : undefined}
          role="button"
          tabIndex={0}
          aria-label={`Pay with saved ${displayBrand} card ending in ${displayLast4}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (!isLoading) onPayWithSavedCard();
            }
          }}
        >
          {/* Card Logo */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: 'background.paper',
            borderRadius: 0.5,
            px: 1,
            py: 0.5,
            minWidth: 48
          }}>
            {renderCardLogoByBrand(displayBrand, 24)}
          </Box>
          
          {/* Card Info */}
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {displayBrand.toUpperCase()} •••• {displayLast4}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              Saved Card
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Spacer to push button to bottom */}
      <Box sx={{ flexGrow: 1 }} />

      {/* Pay with Saved Card Button - with shimmer animation to draw attention */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 1,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: '-100%',
            width: '100%',
            height: '100%',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
            animation: 'buttonShimmer 2s infinite',
            zIndex: 1,
            pointerEvents: 'none'
          },
          '@keyframes buttonShimmer': {
            '0%': { left: '-100%' },
            '100%': { left: '100%' }
          }
        }}
      >
        <LoadingButton
          fullWidth
          color="primary"
          variant="contained"
          size="large"
          onClick={onPayWithSavedCard}
          pending={isLoading}
          type="button"
          aria-label={`Pay $${amount.toFixed(2)} with saved card`}
          sx={{ position: 'relative', zIndex: 0 }}
        >
          {`Pay $${amount.toFixed(2)} with Saved Card`}
        </LoadingButton>
      </Box>
    </Box>
  );
};

export default DatacapCardForm;
