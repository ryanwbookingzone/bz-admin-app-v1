import React, { memo, useState, useEffect } from "react";
import { Grid, TextField } from "@material-ui/core";
import { useSelector, useDispatch } from "src/store";
import { updateFormField, updateFormValues } from "src/slices/calendarForm";
import { Utils } from "src/services/Utils";
import { setResetCalendar } from "src/slices/calendar";

const formValuesJson = {
  name: '',
  bookingPhone: '',
  paymentPhone: '',
  bookingEmail: '',
  paymentEmail: '',
  bookingId: '',
  prefix: '',
  guestHonorName: '',
  guestHonorAge: ''
};

const errorJson = {
  name: '',
  bookingPhone: '',
  bookingEmail: ''
};

const CustomerContactForm = memo(() => {
  const dispatch = useDispatch();
  const { isCalendarReset } = useSelector((state) => state.calendar);
  const { isMobile, isIpad } = useSelector((state) => state.calendar);
  const [formValues, setFormValues] = useState(formValuesJson);
  const [formErrors, setFormErrors] = useState(errorJson);

  useEffect(() => {
    if (isCalendarReset) {
      setFormValues(formValuesJson);
      dispatch(setResetCalendar(false));
    }
  }, [isCalendarReset]);

  const formatPhoneNumber = (value) => {
    if (!value) return value;
    const phoneNumber = value.replace(/[^\d]/g, "");
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    }
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
  };

  const handlePhoneNum = (e) => {
    const formattedPhoneNumber = formatPhoneNumber(e.target.value);
    setFormValues((prevValues) => ({
      ...prevValues,
      bookingPhone: formattedPhoneNumber,
    }));
  };

  const handleChange = (e) => {
    const values = Utils.copy(formValues);
    values[e.target.name] = e.target.value;
    setFormValues(values);
  };

  // Example function to update all form values at once
  const handleUpdateAllFormValues = (newValues) => {
    // Update local state
    setFormValues(newValues);
    
    // Update Redux store with all values at once
    dispatch(updateFormValues(newValues));
  };

  const handleBlur = (event) => {
    let { value } = event.target;
    let { name } = event.target;


    // Validation
    let error = "";
    switch (name) {
      case "name":
        error = value && value.trim().length < 2 ? "Must be 2 characters or more" : "";
        break;

      case "bookingPhone":
        const phoneRegex = /^\(?(\d{3})\)?[- ]?(\d{3})[- ]?(\d{4})$/; // formatted phone number regex
        error = value && !phoneRegex.test(value) ? "Please enter a valid mobile number" : "";
        break;

      case "bookingEmail":
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Simple email regex
        error = value && !emailRegex.test(value) ? "Invalid email" : "";
        break;

      default:
        error = "";
    }

    // Ensure either bookingPhone or bookingEmail is filled
    // if ((name === "bookingPhone" || name === "bookingEmail") && !formValues.bookingPhone && !formValues.bookingEmail) {
    //   error = "Phone Number or Email is required";
    // }

    // Update the formErrors state
    setFormErrors((prevErrors) => ({
      ...prevErrors,
      [name]: error,
    }));

    // Update Redux store with all values at once
    dispatch(updateFormValues(formValues));
  };

  return (
    <Grid container spacing={2} md={8} sx={{ ml: 0 }}>
      {/* {!isMobile && !isIpad && <Grid item md={2} />} */}
      <Grid item md={3} xs={12} sm={6}>
        <TextField
          fullWidth
          name="guestHonorName"
          onChange={handleChange}
          label="Guest Honor Name"
          onBlur={handleBlur}
          // error={Boolean(touched.guestHonorName && errors.guestHonorName)}
          // helperText={touched.guestHonorName && errors.guestHonorName}
          value={formValues.guestHonorName}
          variant="outlined"
        />
      </Grid>
      <Grid item md={3} xs={12} sm={6}>
        <TextField
          fullWidth
          name="guestHonorAge"
          onChange={handleChange}
          label="Guest Honor Age or DOB"
          // type="number"
          onBlur={handleBlur}
          // error={Boolean(touched.guestHonorAge && errors.guestHonorAge)}
          // helperText={touched.guestHonorAge && errors.guestHonorAge}
          value={formValues.guestHonorAge}
          variant="outlined"
        />
      </Grid>

      {!isMobile && !isIpad && <Grid item md={2} />}
      {!isMobile && !isIpad && <Grid item md={2} />}
      {/* {!isMobile && !isIpad && <Grid item md={3} />} */}
      {/* {!isMobile && !isIpad && <Grid item md={3} />} */}

      <Grid item md={3} xs={12} sm={6}>
        <TextField
          fullWidth
          name="name"
          label="Name"
          onChange={handleChange}
          onBlur={handleBlur}
          error={!!formErrors.name}
          helperText={formErrors.name || ""}
          value={formValues.name}
          variant="outlined"
        />
      </Grid>

      <Grid item md={3} xs={12} sm={6}>
        <TextField
          fullWidth
          name="bookingPhone"
          label="Phone"
          onChange={handlePhoneNum}
          onBlur={handleBlur}
          error={!!formErrors.bookingPhone}
          helperText={formErrors.bookingPhone || ""}
          value={formValues.bookingPhone}
          variant="outlined"
        />
      </Grid>

      <Grid item md={3} xs={12} sm={6}>
        <TextField
          fullWidth
          name="bookingEmail"
          label="Email"
          onChange={handleChange}
          onBlur={handleBlur}
          error={!!formErrors.bookingEmail}
          helperText={formErrors.bookingEmail || ""}
          value={formValues.bookingEmail}
          variant="outlined"
        />
      </Grid>

      <Grid item md={3} xs={12} sm={6}>
        <TextField
          fullWidth
          name="bookingId"
          label="Booking Id"
          onChange={handleChange}
          value={formValues.bookingId}
          variant="outlined"
        />
      </Grid>
    </Grid>
  );
});

export default CustomerContactForm;
