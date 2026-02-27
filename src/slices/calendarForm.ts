import { createSlice } from '@reduxjs/toolkit';

interface CalendarFormState {
  name: string;
  bookingPhone: string;
  paymentPhone: string;
  bookingEmail: string;
  paymentEmail: string;
  bookingId: string;
  prefix: string;
  guestHonorName: string,
  guestHonorAge: string,
  paymentReceived: boolean,
  receiptNo: string,
  paymentMethod: string
}

const initialState: CalendarFormState = {
  name: '',
  bookingPhone: '',
  paymentPhone: '',
  bookingEmail: '',
  paymentEmail: '',
  bookingId: '',
  prefix: '',
  guestHonorName: '',
  guestHonorAge: '',
  paymentReceived: false,
  receiptNo: '',
  paymentMethod: ''
};

const calendarFormSlice = createSlice({
  name: 'calendarForm',
  initialState,
  reducers: {
    updateFormField(state, action) {
      const { field, value } = action.payload;
      state[field] = value;
    },
    resetForm(state) {
      return initialState;
    },
    updateFormValues(state, action) {
      const formValues = action.payload;
      return { ...state, ...formValues };
    }
  }
});

export const { updateFormField, resetForm, updateFormValues } = calendarFormSlice.actions;
export default calendarFormSlice.reducer; 