import { useEffect, useState } from "react";
import { Typography, Grid, Button, Box, TextField } from "@material-ui/core";
import { bookingStatusList, externalPalette } from "src/constants";
import { setBookingData, setBookingItem } from "src/slices/calendar";
import { useDispatch, useSelector } from 'src/store';
import useSettings from 'src/hooks/useSettings';
import { useTranslation } from 'react-i18next';

const dispatch = useDispatch();
const { t } = useTranslation();
const { bookingData, bookingItem, depositDetails, waitDepositDetails } = useSelector((state) => state.calendar);
const { settings } = useSettings();
const [selectedTheme, setSelectedTheme] = useState<string>();
const [addWaitlist, setAddWaitlist] = useState<string>('');

useEffect(() => {
  setSelectedTheme(settings.theme);
}, [settings.theme]);

export const handleAddWaitlist = (values, handleChange) => {
    return (
      <>
        <Typography color="textPrimary" variant="subtitle2">
          {t("reservationMessages.addWaitlist")}
        </Typography>
        <Grid container spacing={1} md={12}>
          <Grid item md={6}>
            <Button
              variant={addWaitlist === 'yes' ? 'contained' : 'outlined'}
              color="primary"
              onClick={() => handleConfirmWaitlist(values)}
              sx={{ my: 2, mr: 1 }}
              style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal', width: '100%' }}
              size="medium"
              type='button'
            >
              Yes, Add to Waitlist
            </Button>
          </Grid>
          <Grid item md={6}>
            <Button
              variant={addWaitlist === 'no' ? 'contained' : 'outlined'}
              color="primary"
              onClick={handleCancelWaitlist}
              sx={{ my: 2, mr: 1 }}
              style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal', width: '100%' }}
              size="medium"
              type='button'
            >
              No, Don't Add
            </Button>
          </Grid>
          <Box
            sx={{ backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? externalPalette.highlightDark : externalPalette.highlightLight, borderRadius: '7px', opacity: 1, m: 1, mr: 0 }}>
            <Typography color="textPrimary" variant="subtitle2" sx={{ m: 1 }}>
            {t("reservationMessages.waitlistNote")}
            </Typography>
          </Box>
          <Grid container spacing={1} md={12} sx={{ my: 1, ml: '2px' }}>
            <Grid item md={6}>
              <TextField
                autoComplete="off"
                name="waitTime"
                label="Wait Time"
                onChange={handleChange}
                value={values.waitTime}
                variant="outlined"
                type="number"
                className="square-input-box"
                sx={{ borderRadius: '5px', width: '100%' }}
                InputProps={{
                  inputProps: {
                    min: 0, step: 'any'
                  }
                }}
              />
            </Grid>
            <Grid item md={6}>
              <TextField
                autoComplete="off"
                name="estimateTime"
                label="Estimated Time"
                onChange={handleChange}
                value={values.estimateTime}
                variant="outlined"
                type="number"
                className="square-input-box"
                sx={{ borderRadius: '5px', width: '100%' }}
                InputProps={{
                  inputProps: {
                    min: 0, step: 'any'
                  }
                }}
              />
            </Grid>
          </Grid>
        </Grid>
        <Grid
          container
          md={12}
        >
          <Grid
            item
            md={8}
            sx={{ mt: '25px' }}
          >
            <Typography
              color="textSecondary"
              variant="subtitle1"
              sx={{ fontWeight: 'bold' }}
            >
              Would like to add on with this?
            </Typography>
          </Grid>
          <Grid
            item
            md={4}
            sx={{ my: 2 }}
          >
            <Button
              style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
              variant="contained"
              color="primary"
              size="small"
              type="button"
              // onClick={() => handleAddonPopover(true)} //commenting for now
            >
              Add Add-on
            </Button>
          </Grid>
        </Grid>
      </>
    );
  };

export const handleConfirmWaitlist = (values) => {
  setAddWaitlist('yes');
  if (bookingData && bookingData.items && bookingData.items.length) {
    const tempBooking = JSON.parse(JSON.stringify(bookingData));
    tempBooking.items[0].estimateTime = values.estimateTime;
    tempBooking.items[0].waitTime = values.waitTime;
    tempBooking.items[0].status = bookingStatusList.wait;
    tempBooking.items[0].isWaitList = true;
    tempBooking.items[0].title = '';
    tempBooking.items[0].date = tempBooking.items[0].start;
    dispatch(setBookingItem(tempBooking.items[0]));
    dispatch(setBookingData(tempBooking));
  }
};

export const handleCancelWaitlist = () => {
  setAddWaitlist('no');
  // onClose(); commenting for now
};

export const handleResetWaitlist = () => {
  setAddWaitlist('');
  if (bookingData && bookingData.items && bookingData.items.length) {
    const temp = JSON.parse(JSON.stringify(bookingData));
    temp.items[0].status = bookingStatusList.initiated;
    dispatch(setBookingData(temp));
  }
};