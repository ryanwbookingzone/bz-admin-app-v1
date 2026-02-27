/**
 * Card Encryption Utility
 * Uses Web Crypto API for AES-256-GCM encryption of card details
 */

/**
 * Gets the Web Crypto API instance
 * Works in both browser and Node.js environments
 */
const getWebCrypto = (): Crypto | null => {
  if (typeof window !== 'undefined' && window.crypto) {
    return window.crypto;
  }
  if (typeof globalThis !== 'undefined' && globalThis.crypto) {
    return globalThis.crypto as Crypto;
  }
  return null;
};

export interface CardDetailsForEncryption {
  cardNumber: string;
  expirationMonth: string;
  expirationYear: string;
  cvv: string;
}

/**
 * Encrypts card details in the browser before sending to API
 * Uses Web Crypto API (available in all modern browsers)
 * 
 * @param cardDetails - Card details to encrypt
 * @returns Promise<string> - Encrypted string prefixed with 'ENC:' or fallback 'UNENC:'
 */
export const encryptCardDetails = async (cardDetails: CardDetailsForEncryption): Promise<string> => {
  try {
    // HARDCODED encryption key - TODO: Move to environment variable when S3 bucket is configured
    // 64 hex characters = 32 bytes = 256 bits for AES-256
    const keyHex = 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2';
    
    if (!keyHex || keyHex.length !== 64) {
      console.warn('[Card Encryption] Key not configured or invalid length, sending unencrypted');
      // Return base64 encoded JSON as fallback (not encrypted, but identified by prefix)
      return 'UNENC:' + btoa(JSON.stringify(cardDetails));
    }

    // Get Web Crypto API
    const webCrypto = getWebCrypto();
    if (!webCrypto || !webCrypto.subtle) {
      console.warn('[Card Encryption] Web Crypto not available, sending unencrypted');
      return 'UNENC:' + btoa(JSON.stringify(cardDetails));
    }

    // Convert hex key to Uint8Array (32 bytes = 256 bits)
    const keyBytes = new Uint8Array(32);
    for (let i = 0; i < 32; i++) {
      keyBytes[i] = parseInt(keyHex.substr(i * 2, 2), 16);
    }

    // Import key for AES-GCM
    const cryptoKey = await webCrypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt']
    );

    // Generate random IV (12 bytes for AES-GCM)
    const iv = webCrypto.getRandomValues(new Uint8Array(12));

    // Encrypt the card details
    const encoder = new TextEncoder();
    const data = encoder.encode(JSON.stringify(cardDetails));
    
    const encryptedBuffer = await webCrypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv },
      cryptoKey,
      data
    );

    // Combine IV + encrypted data (IV is needed for decryption)
    const encryptedArray = new Uint8Array(encryptedBuffer);
    const combined = new Uint8Array(iv.length + encryptedArray.length);
    combined.set(iv);
    combined.set(encryptedArray, iv.length);

    // Convert to base64 (compatible with older TypeScript targets)
    let binaryString = '';
    for (let i = 0; i < combined.length; i++) {
      binaryString += String.fromCharCode(combined[i]);
    }
    const base64 = btoa(binaryString);
    
    console.log('[Card Encryption] Card details encrypted successfully');
    return 'ENC:' + base64;
  } catch (error) {
    console.error('[Card Encryption] Encryption failed:', error);
    // Fallback to unencrypted (for development/testing when key is not set)
    return 'UNENC:' + btoa(JSON.stringify(cardDetails));
  }
};
