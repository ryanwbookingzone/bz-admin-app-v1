// NimiqQRScanner.tsx

import React, { useEffect, useRef, useState } from 'react';
import QrScanner from 'qr-scanner';

interface QRScannerProps {
  handleScan: (scanData: { text: string }) => void;
  onError?: (error: any) => void;
  disabled?: boolean;
}

const NimiqQRScanner: React.FC<QRScannerProps> = ({ handleScan, onError, disabled }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<QrScanner | null>(null);
  const [cameraStarted, setCameraStarted] = useState(false);

  useEffect(() => {
    if (!videoRef.current || disabled) return;

    const videoElem = videoRef.current;

    scannerRef.current = new QrScanner(
      videoElem,
      result => {
        // `result` is the decoded qr text
        handleScan({ text: result.data });
        // pause, then resume after short delay to avoid duplicates
        scannerRef.current?.pause();
        setTimeout(() => {
          scannerRef.current?.start();
        }, 1500);
      },
      {
        preferredCamera: 'environment',
        maxScansPerSecond: 5, // tune this
        highlightScanRegion: true,
        // Optional: region of interest to speed up scanning
        calculateScanRegion: video => {
          // For example: center square
          const { videoWidth: w, videoHeight: h } = video;
          const size = Math.min(w, h) * 0.6;
          const x = (w - size) / 2;
          const y = (h - size) / 2;
          return { x, y, width: size, height: size, downScaledWidth: 400, downScaledHeight: 400 };
        }
      }
    );

    scannerRef.current
      .start()
      .then(() => setCameraStarted(true))
      .catch(err => {
        console.error('QR Scanner start error:', err);
        if (onError) onError(err);
      });

    return () => {
      scannerRef.current?.destroy();
      scannerRef.current = null;
    };
  }, [handleScan, onError, disabled]);

  return (
    <div style={{ width: '100%', maxWidth: 480, position: 'relative' }}>
      <video
        ref={videoRef}
        style={{ width: '100%', borderRadius: '8px', border: '2px solid #333' }}
        muted
        playsInline
        aria-disabled={disabled}
      />
      {disabled && <div>Loading...</div>}
      {!cameraStarted && <div>Initializing camera...</div>}
    </div>
  );
};

export default NimiqQRScanner;