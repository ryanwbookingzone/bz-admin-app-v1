import { Box, Button, Grid, Typography } from '@material-ui/core';
import React, { useState, useEffect, ChangeEvent } from 'react';
import * as _ from "lodash";
import { ConfirmDialogNew, Spinner } from 'src/components/common';
import SplitPaymentForm from './SplitPaymentForm';
import { useDispatch, useSelector } from 'src/store';
import { Utils } from "src/services/Utils";
import { setIsSplit, setSplitPayDetails, setIsEdit, setPayableAmount, setCurrentSplit, setCurrentPerson, setCurrentSplitId, setCurrentSplitIndex, setNewSplitBalance, setDeleteArray } from 'src/slices/payment';
import { splitPaymentJson } from 'src/utils/ServicesJson';
import { useTranslation } from "react-i18next";
import { Asf } from 'src/services';
import { useSnackbar } from "notistack";
import { bookingStatusList } from 'src/constants';
import IconButtonWithText from 'src/components/common/IconButtonText';
import { checkUpfrontSplit, getUpdatedSplitDetails } from '../PayUtils';
import SplitDialog from './SplitDialog';

const SplitPayment = (props: any) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const { bookingDetail, gcDetails } = useSelector((state) => state.calendar);
  const { splitPayDetails, isSplit, isEdit, payableAmount, currentSplitId, isCurrentTip, currentPerson, currentSplitIndex, newSplitBalance, isCurrentSplitPaid } = useSelector((state) => state.payment);
  const { getServiceFee, editBooking, fromEditBooking, newBalanceAmount, handleUpdateOk, handleCloseIcon, isFullPay } = props;
  const [isFormVisible, setFormVisible] = useState<boolean>(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState<boolean>(false);
  const [isFetchingDetails, setFetchingDetails] = useState<boolean>(false);
  const [isRevertingSplit, setRevertingSplit] = useState<boolean>(false);
  const [addBalancePopup, setAddBalancePopup] = useState<boolean>(false);
  console.log('splitindex', currentSplitIndex);

  //Handles the update booking when new total is less than previous total, so need to update split so it opens split popup
  useEffect(() => {
    if (fromEditBooking) {
      handleEdit();
    }
  }, [fromEditBooking])

  /**
 * Handles the process of initiating split payment, considering various conditions.
 * The function checks if booking details and payment details are available. If present,
 * it further verifies the payment status and positive balance. If the conditions are met,
 * it calls the getServiceFee function to get updated amounts. If the service response is valid,
 * it sets the payable amount based on the response and makes the split form visible. 
 * In case of any issues with the conditions or service response, appropriate error messages are displayed.
 *  
 * @returns {Promise<void>} A Promise that resolves after the split form handling is completed.
 * 
 * Expected response JSON from getServiceFee function:
 * {
 *   response: {},          // The response from the service fee API
 *   payDetails: {}          // Updated & Manipulated payment details of the booking fetched from the API
 * }
 */
  const handleOpenSplitForm = async () => {
    setFetchingDetails(true);

    try {
      // Check if bookingDetail is defined and has payment details
      if (bookingDetail && bookingDetail.paymentDetails) {

        // Check if payment status is true and booking still has a remaining balance to pay
        if (bookingDetail.paymentDetails.status && bookingDetail.paymentDetails.depositAmounts.balance > 0) {

          // Call the service fee API to get updated paymentAmount and balance
          const serviceResponse = await getServiceFee(false, undefined, true);

          // Check if the serviceResponse has a valid response status (success status 200)
          if (serviceResponse.response && serviceResponse.response.status && serviceResponse.response.status === 200) {
            // Set the updated payable amount and allow split payment

            // check for 0 upfront booking
            if (serviceResponse.payDetails.depositDetails.upfrontDepositAmount === 0 && Utils.getBoolean(serviceResponse.payDetails.depositDetails.upfrontDepositStatus) && serviceResponse.payDetails.depositAmounts.paidAmount === 0 && !isCurrentTip) { //fix 1863
              dispatch(setPayableAmount(serviceResponse.payDetails.depositAmounts.balance));
            } else {
              dispatch(setPayableAmount(serviceResponse.payDetails.depositAmounts.paymentAmount));
            }
            // Allow split payment
            setFormVisible(true);
          } else {
            // Display an error message if there is an issue with the service response
            enqueueSnackbar("Cannot open split form at the moment. Please try again later.", {
              anchorOrigin: {
                horizontal: "right",
                vertical: "top",
              },
              variant: "error",
            });
          }
        } else {
          // If payment status is false, allow split payment 
          setFormVisible(true);
        }
      } else {
        // Throw an error if booking details or payment details are not present
        throw new Error("Booking details or payment details not found.");
      }
    } catch (error) {
      // Handle any unexpected errors during the process
      console.error('Error opening split form:', error);

      // Display an error message for unexpected errors
      enqueueSnackbar(error?.message || "An unexpected error occurred. Please try again later.", {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    } finally {
      // Set fetching details to false regardless of success or failure
      setFetchingDetails(false);
    }
  };


  const handleSubmit = () => {
    if (fromEditBooking) {// Handle split edit after booking edit
      dispatch(setIsSplit(false));
      // Set the state to hide the form
      setFormVisible(false);
      handleUpdateOk();
    } else {
      setConfirmDialogOpen(true);
    }
  };

  /**
  * Updates the split payment details in the Redux store based on the provided splitDetail.
  *
  * @param {Object} splitDetail - The split payment details fetched.
  */
  const updateSplitDetails = (splitDetail: any) => {
    try {
      // get updated split details with calculated keys
      const updatedSplitDetail = Utils.copy(getUpdatedSplitDetails(splitDetail));

      // Find current Split Index and Dispatch Redux
      const splitIndex = Utils.getCurrentSplit(updatedSplitDetail);
      dispatch(setCurrentSplitIndex(splitIndex));

      // set currentsplit to true, if split not yet paid
      if (!updatedSplitDetail.isTotalAmountPaid) {
        dispatch(setCurrentSplit(true));
      } else {
        dispatch(setCurrentPerson({})); //fix 1896
      }

      //Dispatch CurrentSplitId
      const id = Utils.getCurrentSplitId(updatedSplitDetail.splitPayments);
      dispatch(setCurrentSplitId(id));

      // Dispatch the updated split payment details to the Redux store
      dispatch(setSplitPayDetails(updatedSplitDetail));

    } catch (error) {
      // Log errors related to updating split payment details
      console.error("Error in updating Split Details Redux:", error);
      dispatch(setCurrentPerson({}));
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
  };

  // Handles the closure of a form, including fetching split customer information and updating state
  const handleCloseDialog = async () => {
    setFetchingDetails(true);
    try {
      // Check if adding split details & user clicks on close form icon, dispatch actions with a default splitPaymentJson and isSplit to false
      if (!isEdit && !bookingDetail.splitPayment) {    // splitpayment key to check if booking already has some split
        dispatch(setSplitPayDetails({
          splitPayments: [splitPaymentJson]
        }));
        dispatch(setIsSplit(false));

        // Set the state to hide the form
        setFormVisible(false);
        setFetchingDetails(false);
        return;
      }

      // Check if bookingDetail is defined
      if (bookingDetail) {
        // Attempt to fetch the customer list for split payments
        const req = {
          bookingId: bookingDetail.bookingId,
          itemId: bookingDetail.itemId,
          outletId: bookingDetail.outletId
        }
        const customerList = await Asf.user.getSplitCustomerList(req);

        // Check if API throws 404: Not Found Error
        if (customerList && customerList.status && customerList.status === 404) {
          console.log('error 404 arohi')
          throw new Error("Split Payment Details Not Found!");
        }

        // Get Latest Split Index according to the response data
        let index = Utils.getCurrentSplit(customerList.data);
        setCurrentSplitIndex(index);

        // Check if customerList is defined and has split payments
        if (customerList && customerList.data && customerList.data.splitPayments && customerList.data.splitPayments.length) {
          // Dispatch actions to set split payment details and isSplit to true
          let filteredList = Utils.filterSplitPersonList(customerList.data)
          updateSplitDetails(filteredList);
          dispatch(setIsSplit(true));
        } else {
          // If no split payments, dispatch actions with a default splitPaymentJson and isSplit to false
          dispatch(setSplitPayDetails({
            splitPayments: [splitPaymentJson]
          }));
          dispatch(setIsSplit(false));
        }

        // Set the state to hide the form
        setFormVisible(false);
        dispatch(setIsEdit(false));

        // If deleteArray has length, reset the redux
        dispatch(setDeleteArray([]));

        if (fromEditBooking) { //Calls to close booking update popup
          handleCloseIcon();
        }
      } else {
        throw new Error("Booking Details not found");
      }
    } catch (error) {
      // Handle errors
      console.log('Error handling the form close:', error);

      // If API responds with status 404, dispatch actions with a default splitPaymentJson, set isSplit to false and close form
      if (error.status && error.status === '404') {
        dispatch(setSplitPayDetails({
          splitPayments: [splitPaymentJson]
        }));
        dispatch(setIsSplit(false));

        // Set the state to hide the form
        setFormVisible(false);
      } else {
        // Set the state to hide the form
        setFormVisible(false);
      }
    }
    setFetchingDetails(false);
  };


  /**
  * Resets the split amounts for all customers to zero.
  */
  const resetAmounts = (event: any, reason: string) => {
    try {
      // Check if the user is clicking on the backdrop
      if (reason && reason === "backdropClick") {
        return;
      }

      // Check if splitPayDetails is undefined or splitPayments is empty
      if (!splitPayDetails || !splitPayDetails.splitPayments || splitPayDetails.splitPayments.length === 0) {
        throw new Error('Split payment details or splitPayments is undefined or empty.');
      }

      // Update splitAmt to 0 for each person in the splitPayments array
      const splitPaymentDetailsCopy = JSON.parse(JSON.stringify(splitPayDetails));
      splitPaymentDetailsCopy.splitPayments.forEach((person: any) => {
        person.splitAmt = 0;
      });

      // Dispatch the updated split payment details to the Redux store
      dispatch(setSplitPayDetails(splitPaymentDetailsCopy));
    } catch (error) {
      // Log errors related to resetting split amounts
      console.error('Error in resetAmounts:', error);
      // Display error message
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top',
        },
        variant: 'error',
      });
    }
  };

  /**
  * Handles splitting the payment evenly among customers.
  */
  const handleSplitEven = () => {
    try {
      // Check if necessary data is available for the split
      if (
        bookingDetail &&
        Object.keys(bookingDetail).length &&
        bookingDetail.paymentDetails &&
        splitPayDetails &&
        Object.keys(bookingDetail).length &&
        splitPayDetails.splitPayments &&
        splitPayDetails.splitPayments.length
      ) {
        // Get deposit Amounts from booking
        const paymentAmount = !!payableAmount ? payableAmount : bookingDetail.paymentDetails.depositAmounts.paymentAmount;

        // Get the count of customers for which amount is splitted
        const count = splitPayDetails.splitPayments.length;

        // Calculate split amounts using utility function
        const splitAmounts = Utils.splitAmount(paymentAmount, count);

        // Update split amounts for each person
        const splitDetails = JSON.parse(JSON.stringify(splitPayDetails));
        splitDetails.splitPayments.map((person: any, i: number) => {
          person.splitAmt = splitAmounts[i];
        });

        // Dispatch the updated split details to the state
        dispatch(setSplitPayDetails(splitDetails));
      } else {
        throw new Error("Invalid data for splitting payments evenly.");
      }
    } catch (error) {
      // Handle exceptions
      console.error('Error in handleSplitEven:', error);

      // Display error message if needed
      enqueueSnackbar(error.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top',
        },
        variant: 'error',
      });
    }
  };


  /**
  * Handles the validation for splitting payments.
  *
  * @returns {boolean} - True if validation fails, false otherwise.
  */
  const handleValidation = () => {
    // Check if bookingDetail is undefined or empty
    if (!bookingDetail || Object.keys(bookingDetail).length === 0 || !bookingDetail.paymentDetails) {
      return true;
    }

    // Check if splitPayDetails is undefined or empty
    if (!splitPayDetails || Object.keys(splitPayDetails).length === 0 || !splitPayDetails.splitPayments || splitPayDetails.splitPayments.length === 0) {
      return true;
    }

    // Check if isEdit is true and it should not from update booking flow
    // if (isEdit && !fromEditBooking) {
    //   return false;
    // }

    // Calculate the total amount from splitPayments
    let splitAmounts = [];
    for (let i = 0; i < splitPayDetails.splitPayments.length; i++) {
      if (fromEditBooking) { //Handles update booking balance validation
        if (splitPayDetails.splitPayments[i].paymentStatus === 1) {
          splitAmounts.push(parseFloat(splitPayDetails.splitPayments[i].splitAmt));
        }
      } else {
        splitAmounts.push(parseFloat(splitPayDetails.splitPayments[i].splitAmt));
      }
    }
    const total = _.round(_.sum(splitAmounts), 2);

    // Check if the total splitted amount is equal to the payable amount
    let paymentAmount = !!payableAmount ? payableAmount : bookingDetail.paymentDetails.depositAmounts.paymentAmount;
    // Set payableAmount for edit split
    if (isEdit && !fromEditBooking) {
      paymentAmount = splitPayDetails.totalSplitAmount;
    }
    if (fromEditBooking) { //Handles update booking balance validation
      paymentAmount = newBalanceAmount;
    }
    paymentAmount = _.round(paymentAmount, 2);
    if (total === paymentAmount) {
      return false;
    }

    // If none of the above conditions match, return true
    return true;
  }

  /**
  * Handles the process of reverting the split payment.
  */
  const handleRevertSplit = async () => {
    setRevertingSplit(true);
    try {
      // request object
      const req = {
        bookingId: bookingDetail.bookingId,
        itemId: bookingDetail.itemId,
        outletId: bookingDetail.outletId,
        splitId: currentSplitId,
        region: bookingDetail.region,
        bknTimestamp: bookingDetail.bknTimestamp ? bookingDetail.bknTimestamp : bookingDetail.start,
        date: bookingDetail.date,
        start: bookingDetail.start
      };

      // API request to delete the split payment
      const response = await Asf.user.deleteSplit(req);

      // Check if a valid response is received
      if (response && response.status === 200) {
        // Reset split payment details in the Redux store
        dispatch(setSplitPayDetails({
          splitPayments: [splitPaymentJson]
        }));

        // Set the split flag to false
        dispatch(setIsSplit(false));
        dispatch(setCurrentSplit(false));
        dispatch(setCurrentSplitIndex(-1));

        // Display Confirmation message to user
        enqueueSnackbar(response?.message, {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "success",
        });
      } else {
        throw new Error("Failed to get the expected response from the deleteSplit API.");
      }
    } catch (error) {
      console.error("Error in handleRevertSplit:", error);
      // Display error message
      const errorMessage = error?.message || "An unexpected error occurred while reverting Split";
      enqueueSnackbar(errorMessage, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
    setRevertingSplit(false);
  };


  /**
  * Checks if the booking amount can be split among customers.
  *
  * Conditions:
  * 1. If splitting is not configured for the booking, allow splitting.
  * 2. If split details exist and the total amount is already paid, allow splitting.
  * 3. If none of the conditions are met, return false (splitting is not allowed due to an ongoing split process)
  *
  * @returns {boolean} - True if the booking amount can be split, false otherwise.
  */
  const canSplitBookingAmount = (): boolean => {
    if (!isSplit) {
      return true;
    }
    let updatedSplitDetail = getUpdatedSplitDetails(splitPayDetails);
    if (updatedSplitDetail && Object.keys(updatedSplitDetail).length && updatedSplitDetail.isTotalAmountPaid) {
      return true;
    }
    return false;
  };

  const handleEdit = () => {
    dispatch(setIsEdit(true));
    // Check for New Balance after edit booking to add in current split
    let updatedSplitDetail = Utils.copy(getUpdatedSplitDetails(splitPayDetails));
    let balance = bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts.balance;
    let splitUnpaid = Utils.getRoundedPrice(updatedSplitDetail.totalSplitAmount - updatedSplitDetail.totalPaidAmount, 2);
    const upfrontSplit = checkUpfrontSplit(splitPayDetails, currentSplitIndex);
    if (!upfrontSplit && balance !== 0 && splitUnpaid !== 0 && balance !== splitUnpaid) {
      setAddBalancePopup(true);
    } else {
      setFormVisible(true);
    }
  };

  const handleBalanceEdit = () => {
    let balance = bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts.balance ? bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts.balance : 0;
    let updatedSplitDetail = Utils.copy(getUpdatedSplitDetails(splitPayDetails));
    let splitUnpaid = updatedSplitDetail.totalSplitAmount - updatedSplitDetail.totalPaidAmount;

    // Get updated split details with calculated keys and Dispatch
    updatedSplitDetail = Utils.copy(getUpdatedSplitDetails(splitPayDetails, balance - splitUnpaid));
    dispatch(setSplitPayDetails(updatedSplitDetail));
    setPayableAmount(updatedSplitDetail.totalSplitAmount);

    // Set New Balance Redux to the amount added
    dispatch(setNewSplitBalance(balance - splitUnpaid));

    // set balance popup false
    setAddBalancePopup(false);
    setFormVisible(true);
  };

  return (
    <>
      <Spinner show={isFetchingDetails} />
      <SplitDialog
        title={fromEditBooking ? t('splitPayment.editTitle') : t('splitPayment.title')}
        okText={isEdit ? t('button.update') : t('splitPayment.split')}
        cancelText={t('splitPayment.reset')}
        color="success"
        open={isFormVisible}
        handleClose={(event, reason) => resetAmounts(event, reason)}
        handleOk={() => handleSubmit()}
        option
        handleOptionalButton={() => handleSplitEven()}
        disableOkText={handleValidation()}
        disableOptionButton={isEdit}
        disableCancelButton={isEdit}
        optionalText={t('splitPayment.splitEven')}
        isCancelIcon
        handleIcon={handleCloseDialog}
      >
        <>
          {fromEditBooking ? <Typography variant="h6" sx={{ fontWeight: "700" }}>{t('splitPayment.editConfirmTitle')}</Typography> : null}
          <Typography variant='subtitle1' color={fromEditBooking ? 'red' : 'textSecondary'}>{fromEditBooking ? t('splitPayment.editMsg') : t('splitPayment.msg')}</Typography>
          <SplitPaymentForm
            handleForVisibility={(value) => setFormVisible(value)}
            handleConfirmDialog={(value) => setConfirmDialogOpen(value)}
            isConfirmOpen={confirmDialogOpen}
            fromEditBooking={fromEditBooking}
            newBalanceAmount={newBalanceAmount}
            isFullPay={isFullPay}
            editBooking={editBooking}
          />
        </>
      </SplitDialog>
      <ConfirmDialogNew
        cancelText="Cancel"
        okText="Confirm"
        open={addBalancePopup}
        title="Add Balance to Split"
        handleClose={() => {setAddBalancePopup(false); setFormVisible(true);}}
        handleOk={() => handleBalanceEdit()}
        icon
      >
        <Grid sx={{ m: 2 }}>
          <div>
            <Typography variant="h6" sx={{ fontWeight: "700" }}>{'Do you want to add Balance to the existing Split?'}</Typography>
          </div>
        </Grid>
      </ConfirmDialogNew>
      {
        bookingDetail.status === bookingStatusList.success ||
          bookingDetail.status === bookingStatusList.inProgress && bookingDetail.paymentDetails.depositAmounts.balance === 0 && bookingDetail.paymentDetails.depositAmounts.paidAmount === bookingDetail.paymentDetails.depositAmounts.grandTotalWAddonWTip ||
          bookingDetail.status === bookingStatusList.done ||
          bookingDetail.status === bookingStatusList.cancel ||
          gcDetails && !!gcDetails.isCurrentlyApplied ||
          (bookingDetail.paymentDetails.depositDetails.upfrontDepositAmount === 0 && Utils.getBoolean(bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus) && bookingDetail.paymentDetails.depositAmounts.paidAmount === 0 && !editBooking) ||
          (editBooking && bookingDetail.paymentDetails.depositAmounts.balance === 0 && bookingDetail.paymentDetails.status && !bookingDetail.splitPayment) || //fix 1886 - added editbooking check
          (bookingDetail.paymentDetails.depositAmounts.grandTotalWAddonWTip === bookingDetail.paymentDetails.depositAmounts.maxDiscountApplied) ||
          (isCurrentSplitPaid)
          ? null :
          canSplitBookingAmount() ?
            // <Box sx={{ m: 1 }}>
            //   <Button
            //     variant="text"
            //     type="button"
            //     color="primary"
            //     onClick={() => { handleOpenSplitForm() }}
            //     size="large"
            //   >
            //     {t('splitPayment.title')}
            //   </Button>
            // </Box>
            <IconButtonWithText label="Split" handleClick={() => { handleOpenSplitForm() }} icon="split" />
            :
            <Box sx={{ m: 1 }}>
              <Button
                variant="text"
                color="primary"
                type="button"
                onClick={() => { handleEdit() }}
                size="large"
              >
                {t('splitPayment.edit')}
              </Button>
              {splitPayDetails.totalPaidAmount === 0 ?
                <Button
                  variant="text"
                  color="secondary"
                  type="button"
                  onClick={() => { handleRevertSplit() }}
                  size="large"
                >
                  {isRevertingSplit ? `${t('splitPayment.processRevert')}` : `${t('splitPayment.revert')}`}
                </Button>
                : null}
            </Box>
      }
    </>
  );
};

export default SplitPayment;