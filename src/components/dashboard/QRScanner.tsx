import { useEffect, useState } from 'react';
import type { FC } from 'react';
import {
  Box,
  Button,
  Drawer,
  Fab,
  IconButton,
  // FormControlLabel,
  // Switch,
  TextField,
  Tooltip,
  Typography
} from '@material-ui/core';
import QrCodeScannerIcon from '@material-ui/icons/QrCodeScanner';
import { useLocation, useNavigate } from 'react-router-dom';
import { onNavigation, onScanOpen } from '../../slices/qrScan';
import { useDispatch, useSelector } from '../../store';

const pathName = "/app/bookings";

const QRScanner: FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const { isScan, outletId } = useSelector((state) => state.qr);

  const handleQRScan = () => {
    if (!isScan) {
      if (location.pathname === pathName && outletId) {
        dispatch(onScanOpen());
      } else {
        navigate(pathName);
        if (outletId) {
          dispatch(onNavigation());
        }
      }
    }
  };

  return (
    <IconButton
      size="medium"
      type="button"
      onClick={() => handleQRScan()}
      // disabled={!outletId}
      sx={{ p: 0 }}
    >
      <QrCodeScannerIcon fontSize='large' sx={{ color: '#FFFFFF' }} />
    </IconButton>
  );
};

export default QRScanner;