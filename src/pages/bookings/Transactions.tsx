import { Box, Divider, IconButton, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@material-ui/core';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { Asf } from 'src/services';
import { Utils } from 'src/services/Utils';
import { useSnackbar } from 'notistack';
import EditIcon from '@material-ui/icons/Edit';
import CopyIcon from '@material-ui/icons/ContentCopy';
import { ConfirmDialogNew } from 'src/components/common';


const Transactions = (props: any) => {
  const { booking } = props;
  const { enqueueSnackbar } = useSnackbar();
  const [isFetchingTransactions, setFetchingTransactions] = useState<boolean>(false);
  const [transactionList, setTransactionList] = useState<any>();
  const [receiptNo, setReceiptNo] = useState<string>("");
  const [receiptId, setReceiptId] = useState<string>("");
  const [transId, setTransId] = useState<string>();
  const [openReceiptDialog, setOpenReceiptDialog] = useState<boolean>(false);

  // transaction styles
  const styles = {
    transactionCell: {
      display: 'flex',
      alignItems: 'center',
    },

    receiptBox: {
      ml: 2,
      display: 'inline-block',
      mr: 1,
      borderRadius: '6px',
      p: 1,
      py: '2px',
    },
  };

  useEffect(() => {
    getTransactionDetails();
  }, []);

  // This method is to copy data to clipboard
  const copyDataToClipboard = (data) => {
    console.log("Data Copied = ", data);
    navigator.clipboard.writeText(data);
  };

  const getReceiptField = (transaction: any, splitTransaction?: any) => {
    return (
      <Box
        sx={{
          ...styles.receiptBox,
          backgroundColor: (theme) => theme.palette.mode === 'dark' ? '#3d4b5c' : '#E6F1FF',
        }}
      >
        {transaction.receiptNo ? transaction.receiptNo : "Add Receipt"}
        <IconButton
          color="primary"
          sx={{
            p: 0, mx: 0
          }}
          onClick={() => {
            setReceiptId(transaction.receiptId ? transaction.receiptId : undefined);
            setReceiptNo(transaction.receiptNo ? transaction.receiptNo : '');
            setTransId(splitTransaction && splitTransaction.transId ? splitTransaction.transId : undefined)
            setOpenReceiptDialog(true);
          }}
        >
          <EditIcon fontSize="small" sx={{ ml: "4px", mb: "4px" }} />
        </IconButton>
      </Box>
    );
  };

  const getMagTransId = (transaction: any) => {
    return (
      <Box
        sx={{
          ...styles.receiptBox,
          backgroundColor: (theme) => theme.palette.mode === 'dark' ? '#3d4b5c' : '#E6F1FF',
        }}
      >
        Copy MagTransId
        <IconButton
          color="primary"
          sx={{
            p: 0, mx: 0
          }}
          onClick={() => { navigator.clipboard.writeText(transaction.magTransID); }}
        >
          <CopyIcon fontSize="small" sx={{ ml: "4px", mb: "4px" }} />
        </IconButton>
      </Box>
    );
  };

  /** Fetches transaction details for a booking.
  * @returns {Promise<void>} A Promise that resolves when the transaction details are successfully fetched.
  * @throws {Error} If there is an error during the API call to retrieve transaction details.
  * @description
  * This asynchronous function retrieves transaction details for a booking based on the provided parameters.
  * If splitPayment is enabled, it fetches split payments using getSplitCustomerList; otherwise, it fetches regular transactions using getTransactions. 
  * The fetched data is then set to the transactionList state.
  */
  const getTransactionDetails = async (): Promise<void> => {
    // Set flag to indicate that transactions are being fetched
    setFetchingTransactions(true);

    try {
      // Check if the booking object is defined
      if (!booking) {
        throw new Error('Booking object is undefined. Cannot fetch transaction details.');
      }
      // Check if required parameters are defined for constructing the request body
      if (booking.serviceConfigId && (
        booking.outletId === undefined ||
        (booking.bookingId === undefined && booking.waitId === undefined) ||
        booking.itemId === undefined ||
        booking.start === undefined ||
        booking.createdDate === undefined) || 
        !booking.serviceConfigId && ( //fix 1879 - added configId check
        booking.outletId === undefined ||
        (booking.bookingId === undefined && booking.waitId === undefined))
      ) {
        throw new Error('Invalid booking parameters. Cannot construct request body for fetching transaction details.');
      }

      // Prepare request object based on booking details
      const req = {
        outletId: booking.outletId,
        bookingId: booking.bookingId && booking.itemId ? booking.bookingId : '',
        waitId: booking.bookingId && booking.itemId ? '' : booking.waitId,
        itemId: booking.itemId,
        start: booking.start ? booking.start : booking.createdDate,
        createdDate: booking.createdDate
      };

      // Check if split payment is enabled
      if (booking.splitPayment) {
        const res = await Asf.user.getSplitCustomerList(req);
        console.log(res);
        // Set transaction list with split payments data
        setTransactionList(res.data.splitPayments);
      } else {
        const res = await Asf.user.getTransactions(req);
        console.log(res);
        // Set transaction list with regular transactions data
        setTransactionList(res.data);
      }
    } catch (error) {
      // Handle any errors that occur during the API call
      console.error('Error fetching transactions:', error);
      // enqueueSnackbar(error ? error.message : "Unexpected error occured while fetching transaction details", {
      //   anchorOrigin: {
      //     horizontal: 'right',
      //     vertical: 'top'
      //   },
      //   variant: 'error'
      // });
    } finally {
      // Ensure that the fetching flag is set to false, regardless of success or failure
      setFetchingTransactions(false);
    }
  };

  /**
 * Updates the transaction of a booking.
 * @returns {Promise<void>} A Promise that resolves when the transaction is successfully updated.
 * @throws {Error} If the booking is not found, or if request parameters are undefined, or if there is an error during the API call to update the transaction.
 * @description
 * This asynchronous function updates a single transaction of a booking.
 * The function calls updateTransaction to perform the update and displays a success message.
 */
  const updateTransaction = async (): Promise<void> => {
    try {
      // Check if the booking is defined
      if (!booking) {
        throw new Error('Booking not found. Cannot update transaction.');
      }

      // Check if required parameters are defined for constructing the transaction request
      if (
        booking.outletId === undefined ||
        booking.bookingId === undefined ||
        booking.itemId === undefined ||
        receiptNo === undefined
      ) {
        throw new Error('Invalid request parameters. Cannot update transaction.');
      }

      // Check receiptId in transaction
      if (!receiptId) {
        throw new Error('ReceiptId missing in transaction!');
      }

      // Prepare transaction request object
      const transactionRequest = {
        outletId: booking.outletId,
        bookingId: booking.bookingId,
        itemId: booking.itemId,
        receiptId: receiptId,
        receiptNo: receiptNo,
        transId: transId ? transId : undefined
      };

      // Call API to update transaction
      const response = await Asf.user.updateTransaction(transactionRequest);
      console.log(response);
      if (response.status === 200) {
        getTransactionDetails();
      }

      // Display success message using enqueueSnackbar
      enqueueSnackbar(response && response.message ? response.message : "Transaction updated successfully!", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });

      // close receipt dialog box
      setOpenReceiptDialog(false);
    } catch (error) {
      // Handle any errors that occur during the API call
      console.error("Error updating transaction:", error);

      // Display error message using enqueueSnackbar
      enqueueSnackbar(error ? error.message : "Unexpected error occurred", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    }
  };



  return (
    <>
      <ConfirmDialogNew
        cancelText="Cancel"
        okText="Update Receipt Number"
        open={openReceiptDialog}
        title="Update Receipt Details"
        handleClose={() => setOpenReceiptDialog(false)}
        handleOk={() => {updateTransaction()}}
      >
        <Box width="430px">
          <TextField
            value={receiptNo}
            label="Receipt Number"
            fullWidth
            onChange={(event) => setReceiptNo(event.currentTarget.value)}
          />
        </Box>
      </ConfirmDialogNew>
      {isFetchingTransactions ? <Skeleton variant="rectangular" width='100%' height={100} />
        :
        <>
          {transactionList && transactionList.length ?
            <Table>
              <TableHead>
                <TableRow>
                  {booking && booking.splitPayment ? <TableCell>Name</TableCell> : null}
                  <TableCell>Date</TableCell>
                  <TableCell>Payment Method</TableCell>
                  <TableCell>Transaction Type</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Amount</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {booking && transactionList && transactionList.map((dd: any) => <>
                  {booking && !booking.splitPayment && !dd.transactionDetails ? <TableRow>
                    <TableCell>{dd.customerDetails ? dd.customerDetails.name : ''}</TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell></TableCell>
                    <TableCell>{dd.paymentStatus == 1 ? 'Pending' : 'Success'}</TableCell>
                    <TableCell align="right">${Utils.formatPrice(dd.splitAmt)}</TableCell>
                  </TableRow> : <>{booking && booking.splitPayment ? 
                    <>
                    {dd.payments.map((splitTrans) => <>
                      {!splitTrans.transactionDetails ? <>{splitTrans.splitAmt ? <TableRow>
                        <TableCell>{splitTrans.customerDetails ? splitTrans.customerDetails.name : ''}</TableCell>
                        <TableCell></TableCell>
                        <TableCell></TableCell>
                        <TableCell></TableCell>
                        <TableCell>{splitTrans.paymentStatus == 1 ? 'Pending' : 'Success'}</TableCell>
                        <TableCell align="right">${Utils.formatPrice(splitTrans.splitAmt)}</TableCell>
                      </TableRow> : null}</> : <>
                      {splitTrans.transactionDetails.map((transaction) => {
                        return (
                          <TableRow>
                            {booking && booking.splitPayment ? <TableCell>{splitTrans.customerDetails ? splitTrans.customerDetails.name : booking.customerDetails.name}</TableCell> : null}
                            <TableCell>{moment(transaction.createdDate).format('MM/DD/YYYY')}</TableCell>
                            <TableCell>
                              {transaction.type}
                              {(transaction.type === 'cash' || transaction.type === 'other') && getReceiptField(transaction, splitTrans)}
                              {(transaction.type === 'emv' || transaction.type === 'mppg') && transaction.magTransID && getMagTransId(transaction)}
                            </TableCell>
                            <TableCell>{transaction.transactionType}</TableCell>
                            <TableCell>{splitTrans.paymentStatus == 1 ? 'Pending' : 'Success'}</TableCell>
                            <TableCell align="right">${Utils.formatPrice(transaction.amount)}</TableCell>
                          </TableRow>
                        );
                      })}
                      </>}
                      
                    </>)}
                  </> : <>
                    {dd.transactionDetails.map((transaction) => {
                      return (
                        <TableRow>
                          {booking && booking.splitPayment ? <TableCell>{dd.customerDetails ? dd.customerDetails.name : booking.customerDetails.name}</TableCell> : null}
                          <TableCell>{moment(transaction.createdDate).format('MM/DD/YYYY')}</TableCell>
                          <TableCell>
                            {transaction.type}
                            {(transaction.type === 'cash' || transaction.type === 'other') && getReceiptField(transaction, dd)}
                            {(transaction.type === 'emv' || transaction.type === 'mppg') && transaction.magTransID && getMagTransId(transaction)}
                          </TableCell>
                          <TableCell>{transaction.transactionType}</TableCell>
                          <TableCell>{dd.paymentStatus == 1 ? 'Pending' : 'Success'}</TableCell>
                          <TableCell align="right">${Utils.formatPrice(transaction.amount)}</TableCell>
                        </TableRow>
                      );
                  })}
                  </>}</>}
                </>)}
              </TableBody>
            </Table>
            : <>
              <Typography variant="h5" color="textSecondary" sx={{ textAlign: "center", m: 5 }}>No Transaction History Found</Typography>
              <Divider variant="middle" />
            </>}
        </>}
    </>
  );
}

export default Transactions;