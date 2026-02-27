import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AppThunk } from '../store';

interface QRState {
  outletId: string;
  isScan: boolean;
  qrData: any;
  isNavigated: boolean;
  qrDate: Date;
}

const initialState: QRState = {
  outletId: "",
  isScan: false,
  qrData: {},
  isNavigated: false,
  qrDate: new Date()
}

const slice = createSlice({
  name: 'qr',
  initialState,
  reducers: {
    setOutletId(
      state: QRState,
      action: PayloadAction<{ outletId: string }>
    ): void {
      const { outletId } = action.payload;
      state.outletId = outletId;
    },
    onScanOpen(state: QRState): void {
      state.isScan = true;
    },
    onScanClose(state: QRState): void {
      state.isScan = false;
    },
    setQrData(
      state: QRState,
      action: PayloadAction<{ qrData: any }>
    ): void {
      const { qrData } = action.payload;
      state.qrData = qrData;
    },
    onNavigation(state: QRState): void {
      state.isNavigated = true;
    },
    onOutletSelect(state: QRState): void {
      state.isNavigated = false;
    },
    setQRDate(
      state: QRState,
      action: PayloadAction<{ qrDate: Date }>
    ): void {
      const { qrDate } = action.payload;
      state.qrDate = qrDate;
    }
  }
});

export const { reducer } = slice;

export const setOutletId = (
  outletId: any
): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setOutletId({
    outletId: outletId
  }));
};

export const onScanOpen = (): AppThunk => (dispatch): void => {
  dispatch(slice.actions.onScanOpen());
};

export const onScanClose = (): AppThunk => (dispatch): void => {
  dispatch(slice.actions.onScanClose());
};

export const setQrData = (qrData: any): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setQrData({
    qrData: qrData
  }));
};

export const onNavigation = (): AppThunk => (dispatch): void => {
  dispatch(slice.actions.onNavigation());
};

export const onOutletSelect = (): AppThunk => (dispatch): void => {
  dispatch(slice.actions.onOutletSelect());
};

export const setQRDate = (qrDate: any): AppThunk => (dispatch): void => {
  dispatch(slice.actions.setQRDate({
    qrDate: qrDate
  }));
};

export default slice;