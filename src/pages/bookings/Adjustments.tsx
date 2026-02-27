import { Box, Divider, IconButton, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@material-ui/core';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useSnackbar } from 'notistack';
import { Asf } from 'src/services';

const Adjustments = (props: any) => {
  const { booking } = props;
  const [isFetchingAdjustments, setFetchingAdjustments] = useState<boolean>(false);
  const [adjustmentList, setAdjustmentList] = useState<any>();

  useEffect(() => {
    getAdjustmentDetails();
  }, []);

  // This method is to copy data to clipboard
  const copyDataToClipboard = (data) => {
    console.log("Data Copied = ", data);
    navigator.clipboard.writeText(data);
  };

  /** Fetches adjustment details for a booking.
  * @returns {Promise<void>} A Promise that resolves when the adjustment details are successfully fetched.
  * @throws {Error} If there is an error during the API call to retrieve adjustment details.
  * @description
  * This asynchronous function retrieves adjustment details for a booking based on the provided parameters.
  * If splitPayment is enabled, it fetches split payments using getSplitCustomerList; otherwise, it fetches regular adjustments using getAdjustment. 
  * The fetched data is then set to the adjustmentList state.
  */
  const getAdjustmentDetails = async (): Promise<void> => {
    // Set flag to indicate that adjustments are being fetched
    setFetchingAdjustments(true);

    try {
      // Check if the booking object is defined
      if (!booking) {
        throw new Error('Booking object is undefined. Cannot fetch adjustments details.');
      }
      // Check if required parameters are defined for constructing the request body
      if (
        booking.outletId === undefined ||
        booking.bookingId === undefined ||
        booking.itemId === undefined
      ) {
        throw new Error('Invalid booking parameters. Cannot construct request body for fetching adjustment details.');
      }

      // Prepare request object based on booking details
      const req = {
        outletId: booking.outletId,
        bookingId: booking.bookingId && booking.itemId ? booking.bookingId : '',
        itemId: booking.itemId
      };

      // get adjustment history
      const res = await Asf.user.getAdjustments(req);
      console.log(res);
      // Set adjustment list with regular adjustment data
      setAdjustmentList(res.data.items);
    } catch (error) {
      // Handle any errors that occur during the API call
      console.error('Error fetching adjustments:', error);
      // enqueueSnackbar(error ? error.message : "Unexpected error occured while fetching adjustment details", {
      //   anchorOrigin: {
      //     horizontal: 'right',
      //     vertical: 'top'
      //   },
      //   variant: 'error'
      // });
    } finally {
      // Ensure that the fetching flag is set to false, regardless of success or failure
      setFetchingAdjustments(false);
    }
  };

  return (
    <>
      {isFetchingAdjustments ? <Skeleton variant="rectangular" width='100%' height={100} />
        :
        <>
          {adjustmentList && adjustmentList.length ?
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{textAlign: 'center'}}>Name</TableCell>
                  <TableCell sx={{textAlign: 'center'}}>Date</TableCell>
                  <TableCell sx={{textAlign: 'center'}}>Total (Before Adjustment)</TableCell>
                  <TableCell sx={{textAlign: 'center'}}>Adjustment amount</TableCell>
                  <TableCell sx={{textAlign: 'center'}}>Total (After Adjustment)</TableCell>
                  <TableCell sx={{textAlign: 'center'}}>Description</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {booking && adjustmentList && adjustmentList.map((adj: any) => <>
                  <TableRow>
                    <TableCell sx={{textAlign: 'center'}}>{adj.name}</TableCell>
                    <TableCell sx={{textAlign: 'center'}}>{moment(adj.createdAt).format('MM/DD/YYYY')}</TableCell>
                    <TableCell sx={{textAlign: 'center'}}>${adj.prevGrandTotal.toFixed(2)}</TableCell>
                    <TableCell sx={{textAlign: 'center'}}>{adj.adjustmentDirection == 2 ? '-' : ''}${adj.amount.toFixed(2)}</TableCell>
                    <TableCell sx={{textAlign: 'center'}}>${adj.grandTotal.toFixed(2)}</TableCell>
                    <TableCell sx={{maxWidth: '300px', whiteSpace: 'normal'}}>{adj.desc}</TableCell>
                  </TableRow>
                </>)}
              </TableBody>
            </Table>
            : <>
              <Typography variant="h5" color="textSecondary" sx={{ textAlign: "center", m: 5 }}>No Adjustment History Found</Typography>
              <Divider variant="middle" />
            </>}
        </>}
    </>
  );
}

export default Adjustments;