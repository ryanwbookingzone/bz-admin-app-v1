import { Table, TableCell, TableHead, TableRow, TableBody, Box, TextField, Grid, Typography } from '@material-ui/core';
import React, { useState, useEffect, ChangeEvent } from 'react';
import { Asf } from 'src/services';
import { useSnackbar } from 'notistack';
import { Spinner } from 'src/components/common';
import { Utils } from 'src/services/Utils';
import { addonStatus } from 'src/constants';

const addonStates = [
  { value: 'initiated', key: 'Initiated' },
  { value: 'inprogress', key: 'In Progress' },
  { value: 'delivered', key: 'Delivered' },
  { value: 'cancelled', key: 'Cancelled' }
]

const AddonStatus = (props: any) => {
  const { booking, getReservationDetails } = props;
  const { enqueueSnackbar } = useSnackbar();
  const [count, setCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isConfirmLoading, setIsConfirmLoading] = useState<boolean>(false);

  useEffect(() => {
    // console.log('')
  }, [booking]);

  const checkDisabledOptions = (option, status) => {
    if (status === 'inprogress') {
      if (option === 'initiated') {
        return true;
      }
    } else if (status === 'delivered') {
      if (option === 'initiated' || option === 'inprogress') {
        return true;
      }
    } else if (status === 'cancelled') {
      return true;
    }
    return false;
  };

  const handleRequest = async (addon: any, status: string) => {
    setIsConfirmLoading(true);
    try {
      const items = JSON.parse(JSON.stringify(booking.addonItems));
      let cancelled: any;
      const index = items && items.findIndex((item) => item.itemId === addon.itemId && item.status !== addonStatus.cancelled);
      if (index !== -1) {
        items[index] = { ...items[index], status: status };
        if (status === 'cancelled') {
          cancelled = items[index];
          items[index] = { ...items[index], isCancelItem: true };
        }
      }
      let req: any;
      req = {
        update: { addonItems: items },
        bookingId: booking.bookingId,
        itemId: booking.itemId,
        businessId: booking.businessId,
        outletId: booking.outletId,
        date: booking.date,
      };
      if (cancelled) {
        // get updated booking amounts (excluding amount calculation for cancelled addons)
        const updatedBookingWAddons = Utils.getUpdatedAddonAmounts({ ...booking, addonItems: req.update.addonItems });
        const serviceFeeRequest = Utils.getFeeCalData(updatedBookingWAddons);
        const serviceFeeResponse = await Asf.user.getServiceFeeDetail(serviceFeeRequest);
        req.update.paymentDetails = updatedBookingWAddons.paymentDetails;
        req.update.paymentDetails.depositAmounts = serviceFeeResponse.serviceFeeDetails[0].depositAmounts;
        req.update.paymentDetails.processingFeeDetails = serviceFeeResponse.serviceFeeDetails[0].processingFeeDetails;
        // update req data with cancelled item and refundable amount
        const cancelledItem = {
          item: cancelled,
          refundableAmount: Utils.getAddonRefundable('refundableAmount', cancelled, req.update.paymentDetails)
        };
        req = { ...req, cancelledItem: cancelledItem };
      }
      setIsConfirmLoading(false);
      return req;
    } catch (error) {
      setIsConfirmLoading(false);
      console.log('error', error);
    }
  };

  const handleUpdateAddon = async (addon, status) => {
    setIsLoading(true);
    try {
      let req = {};
      req = await handleRequest(addon, status);
      const response = await Asf.user.updateAddonStatus(req);
      console.log(response);
      getReservationDetails(booking);
      setCount(count + 1);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
    } catch (err) {
      console.log('error', err);
      enqueueSnackbar(err && err.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }
    setIsLoading(false);
  };

  return (
    <>
      <Spinner show={isLoading} />
      <Box sx={{ mt: 1 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>
                Addons
              </TableCell>
              <TableCell>
                Qty
              </TableCell>
              <TableCell>
                Status
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {booking && booking.addonItems.map((addon) => (
              <>
                {console.log(count)}
                <TableRow>
                  <TableCell sx={{ borderBottom: 0 }}>
                    <div>{addon.name}</div>
                    <div className='bz-italic' color='textSecondary'>{addon.isRefunded ? 'refunded' : ''}</div>
                  </TableCell>
                  <TableCell sx={{ borderBottom: 0 }}>
                    {addon.count}
                  </TableCell>
                  <TableCell sx={{ borderBottom: 0 }}>
                    <TextField
                      onChange={(e) => handleUpdateAddon(addon, e.target.value)}
                      select
                      SelectProps={{ native: true }}
                      value={addon.status}
                      variant="standard"
                      className='addon-status-select'
                    >
                      {addonStates.map((type) => (
                        <option
                          key={type.key}
                          value={type.value}
                          disabled={checkDisabledOptions(type.value, addon.status)}
                        >
                          {type.key}
                        </option>
                      ))}
                    </TextField>
                  </TableCell>
                </TableRow>
              </>
            ))}
          </TableBody>
        </Table>
      </Box>
    </>
  );
};

export default AddonStatus;
