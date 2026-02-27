import { Box, Button, Grid, TextField, Typography } from "@material-ui/core";

export const confirmWaitlist = (bookingItem, waitPaymentDetailJson, values, bookingStatusList) => {
  const tempBooking = JSON.parse(JSON.stringify(bookingItem));
  tempBooking.estimateTime = values.estimateTime;
  tempBooking.waitTime = values.waitTime;
  tempBooking.status = bookingStatusList.wait;
  tempBooking.isWaitList = true;
  tempBooking.title = '';
  tempBooking.date = tempBooking.items[0].start;
  tempBooking.paymentDetails.depositDetails = JSON.parse(JSON.stringify(waitPaymentDetailJson.depositDetails));
};

export const handleAddWaitlist = (values, handleChange, venueAvailList, addWaitlist, handleConfirmWaitlist, handleCancelWaitlist, selectedTheme, externalPalette) => {
  return (
    <>
      <Typography color="textPrimary" variant="subtitle2">
        {`${!venueAvailList[0].availability ? `Lanes are not available for the particular Service right now. ` : 'Lanes are available.'}Do you want to add customer in waitlist?`}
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
            *Note: If customer agrees to enter into waitlist they have to make partial payment and it is not refundable. Terms & Condition Applied*.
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
    </>
  );
};

export const showAddWaitListView = (planDetail, venueAvailList) => {
  if (planDetail.waitlistStatus) {
    if (venueAvailList[0].waitAvailability) {
      return true;
    }
  } else {
    if (!venueAvailList[0].availability && venueAvailList[0].waitAvailability) {
      return true;
    }
  }
  return false;
};