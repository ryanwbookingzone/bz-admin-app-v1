import type {
    ElementType,
    FC,
    ReactNode
  } from 'react';
  import { useState, useEffect } from 'react';
  import PropTypes from 'prop-types';
  // import { format } from 'date-fns';
  import {
    Box,
    ButtonGroup,
    Card,
    Divider,
    Grid,
    Hidden,
    IconButton,
    Button,
    Tooltip,
    TextField,
    Typography,
    Chip,
    // Typography,
    // InputAdornment
    // Typography
  } from '@material-ui/core';
  import type { CalendarView } from '../../types/calendar';
import { values } from 'lodash';
  
  const AddonToolbar = (props: any) => {
    const { handleAddon, outletId,  customerValues, handleOpenDialog, ...other } = props;

    const handleAddonBooking = () => {
      if (customerValues && customerValues.name && (customerValues.bookingEmail || customerValues.bookingPhone)) {
        handleAddon(true);
      } else {
        handleOpenDialog(true);
      }
    };
  
    return (
      <>
        <Card sx={{ p: 2 }}>
          <Grid
            container
            spacing={1}
            md={12}
            sm={12}
            {...other}
          >
            {/* <Hidden smDown> */}
            <Grid item md={10} sm={9}>
              <Typography variant="h6" color="textPrimary">Would you like to add only Add-on for the customer?</Typography>
            </Grid>
            <Grid item md={2} sm={3}>
              <Button sx={{ float: 'right'  }} disabled={outletId === '0' || !outletId} onClick={handleAddonBooking} type="button" variant="contained">Add Add-on</Button>
            </Grid>
            {/* </Hidden> */}
          </Grid>
        </Card >
      </>
    );
  };
  
  export default AddonToolbar;
  