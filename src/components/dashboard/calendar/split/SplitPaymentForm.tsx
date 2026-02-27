import { Box, Button, Divider, FormHelperText, Grid, IconButton, TextField, Typography } from '@material-ui/core';
import React, { useState, useRef, useEffect } from 'react';
import { Asf } from 'src/services';
import { useSnackbar } from "notistack";
import { useDispatch, useSelector } from 'src/store';
import TrashIcon from '../../../../icons/Trash';
import { setSplitPayDetails, setIsEdit, setIsSplit, setCurrentSplit, setCurrentSplitId, setCurrentSplitIndex, setNewSplitBalance, setDeleteArray } from "src/slices/payment";
import { Formik } from 'formik';
import PlusIcon from '../../../../icons/Plus';
import { splitPaymentJson } from 'src/utils/ServicesJson';
import * as Yup from 'yup';
import { bookingStatusColor, bookingStatusList, deploymentTime, phoneRegex } from 'src/constants';
import { Utils } from 'src/services/Utils';
import { ConfirmDialogNew } from 'src/components/common';
import { useTranslation } from "react-i18next";
import TotalIcon from '@material-ui/icons/MonetizationOn';
import BalanceIcon from '@material-ui/icons/AccountBalanceWallet';
import SplitICon from '@material-ui/icons/DonutLarge';
import useSettings from "src/hooks/useSettings";
import * as _ from "lodash";
import { checkUpfrontSplit, getUpdatedSplitDetails, upfrontBooking } from '../PayUtils';
import moment from 'moment';

const iniValues = {
  splitPayments: [splitPaymentJson],
  submit: null
};

const SplitPaymentForm = (props: any) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { settings } = useSettings();
  const { splitPayDetails, isEdit, payableAmount, isCurrentTip, tipAmount, currentSplitIndex, newSplitBalance, currentSplitId, deleteArray } = useSelector((state) => state.payment);
  const formRef = useRef(null);
  const { enqueueSnackbar } = useSnackbar();
  const { bookingDetail } = useSelector((state) => state.calendar);
  const { handleForVisibility, handleConfirmDialog, isConfirmOpen, fromEditBooking, newBalanceAmount, isFullPay, editBooking } = props;
  const [initialValues, setInitialValues] = useState<any>(iniValues);
  const [isProcessing, setProcessing] = useState<boolean>(false);
  const [isDeleteProcessing, setDeleteProcessing] = useState<boolean>(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState<boolean>(false);
  const [transId, setTransId] = useState<string>("");
  const [originalSplit, setOriginalSplit] = useState<any>(splitPayDetails);

  useEffect(() => {
    if (!isEdit) {
      dispatch(setSplitPayDetails(iniValues));
    } else {
      // get updated split details with calculated keys
      let updatedSplitDetail;
      if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts.balance && newSplitBalance !== 0) {
        updatedSplitDetail = Utils.copy(getUpdatedSplitDetails(splitPayDetails, newSplitBalance));
      } else {
        updatedSplitDetail = Utils.copy(getUpdatedSplitDetails(splitPayDetails, undefined, true));
      }

      // prepare correct JSON to store in redux according to create/ edit payload
      if (updatedSplitDetail && updatedSplitDetail.splitPayments && currentSplitIndex !== -1) {
        let tempSplit;
        tempSplit = {
          isTotalAmountPaid: updatedSplitDetail.isTotalAmountPaid,
          totalPaidAmount: updatedSplitDetail.totalPaidAmount,
          totalSplitAmount: updatedSplitDetail.totalSplitAmount,
          splitPayments: updatedSplitDetail.splitPayments[currentSplitIndex].payments,
          upFrontSplit: updatedSplitDetail.upFrontSplit
        }

        setInitialValues(tempSplit);
        dispatch(setSplitPayDetails(tempSplit));
      }

    }
  }, []);

  useEffect(() => {
    if (!isEdit) {
      setInitialValues(splitPayDetails);
    }
  }, [splitPayDetails]);

  const handleAddCustomer = (values: any) => {
    const ini = JSON.parse(JSON.stringify(values));

    if (isEdit) {
      ini.splitPayments.push({ ...splitPaymentJson, paymentStatus: 1 });
    } else {
      ini.splitPayments.push(splitPaymentJson);
    }
    setInitialValues(ini);
    dispatch(setSplitPayDetails(ini));
  };

  {/** This Method is to handle deleting a customer from UI and database (if transaction of customer already exists) */ }
  const handleDeleteCustomer = async (index: number, values: any) => {
    const ini = JSON.parse(JSON.stringify(values));
    const splitPerson = ini.splitPayments[index];

    // if editing split payment transaction already exists before editing, call delete API
    if (isEdit && splitPerson && splitPerson.transId) {
      setTransId(splitPerson.transId);
      setOpenDeleteDialog(true);
    }
    // else if split payment transaction does not exist, only delete from UI
    else {
      ini.splitPayments.splice(index, 1);
      setInitialValues(ini);
      dispatch(setSplitPayDetails(ini));
    }
  };

  function formatPhoneNumber(value) {
    if (!value) return value;
    const phoneNumber = value.replace(/[^\d]/g, "");
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 4) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    }
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(
      3,
      6
    )}-${phoneNumber.slice(6, 10)}`;
  }

  const handleFormChange = (event, name, index, handleChange) => {
    // check for phone number and get formatted data
    let phone = '';
    if (name === 'phone') {
      phone = formatPhoneNumber(event.currentTarget.value);
    }
    // update formik values manually
    const e = {
      currentTarget: {
        name: event.currentTarget.name,
        value: phone ? phone : event.currentTarget.value
      }
    }
    handleChange(e);

    // update redux state
    const splitDetails = JSON.parse(JSON.stringify(splitPayDetails));
    if (name === 'name') {
      splitDetails.splitPayments[index].customerDetails.name = event.currentTarget.value;
    } else if (name === 'email') {
      splitDetails.splitPayments[index].customerDetails.email = event.currentTarget.value;
    } else if (name === 'phone') {
      splitDetails.splitPayments[index].customerDetails.phone = phone ? phone : event.currentTarget.value;
    } else if (name === 'amount') {
      splitDetails.splitPayments[index].splitAmt = parseFloat(event.currentTarget.value ? event.currentTarget.value : 0);
    }
    dispatch(setSplitPayDetails(splitDetails));
  };

  const handleSplitConfirm = () => {
    console.log(formRef);
    if (formRef && formRef.current) {
      formRef.current.submitForm();
    }
  };

  const checkUpfront0 = () => {
    if (bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus === false && bookingDetail.paymentDetails.depositDetails.upfrontDepositAmount === 0) {
      if (isFullPay) {
        return true;
      }
    }

    return false;
  }


  {/**this function is to form edit v2 request body and make api call to update split changes in database */ }
  const handleUpdateBooking = async () => {
    try {
      let updatedJson: any = {};
      updatedJson.update = JSON.parse(JSON.stringify(bookingDetail));
      updatedJson.businessId = updatedJson.update.businessId;
      updatedJson.outletId = updatedJson.update.outletId;
      updatedJson.bookingId = updatedJson.update.bookingId;
      updatedJson.itemId = updatedJson.update.itemId;
      updatedJson.status = updatedJson.update.status;
      updatedJson.backgroundColor = updatedJson.update.backgroundColor;
      // make payment status false if 0 upfront booking has full payment flag true
      if (checkUpfront0()) {
        updatedJson.update.paymentDetails.status = false;
        updatedJson.update.status = bookingStatusList.holding;
        updatedJson.update.backgroundColor = bookingStatusColor.holding;
      }
      updatedJson.isSplitUpdate = true; // flag to differentiate that API is called after split payment operation
      if (!moment(parseInt(updatedJson.update.createdDate)).isBefore(moment(deploymentTime))) {
        updatedJson.newVer = true;
      } else {
        updatedJson.newVer = false;
      }

      // V2 Api Call
      await Asf.user.fullEditBooking(updatedJson);

    } catch (error) {
      console.log('handle update', error);
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }

  };

  /**
  * Handles the split payment process.
  */
  const handleSplitPayment = async () => {
    try {
      setProcessing(true);

      // Validate required data
      if (!splitPayDetails || !bookingDetail) {
        throw new Error('Split payment details or booking detail is missing.');
      }

      // call delete API before update 
      if (isEdit && deleteArray && deleteArray.length) {
        await handleDeleteSplit();
      }

      // convert all the split amounts to int type if not
      const clonedSplitPayment = Utils.copy(splitPayDetails);
      clonedSplitPayment.splitPayments.map((split: any) => {
        split.splitAmt = parseFloat(split.splitAmt);
      })

      // Prepare the request object
      let paymentAmount = !!payableAmount ? payableAmount : bookingDetail.paymentDetails.depositAmounts.paymentAmount;
      if (isCurrentTip && tipAmount) {
        paymentAmount = paymentAmount + tipAmount;
      }
      let paymentRequest: any = {
        ...clonedSplitPayment,
        region: bookingDetail.region,
        bknTimestamp: bookingDetail.bknTimestamp ? bookingDetail.bknTimestamp : bookingDetail.start,
        start: bookingDetail.start,
        date: bookingDetail.date,
        outletId: bookingDetail.outletId,
        bookingId: bookingDetail.bookingId,
        itemId: bookingDetail.itemId,
        amount: isEdit ? clonedSplitPayment.totalSplitAmount : (!!payableAmount ? payableAmount : bookingDetail.paymentDetails.depositAmounts.paymentAmount)
      };
      paymentRequest.amount = parseFloat(paymentRequest.amount.toFixed(2));
      // add support for new split api
      // if (isEdit) {
      //   const splitIndex = Utils.getCurrentSplit(splitPayDetails);
      //   const currentSplit = clonedSplitPayment.splitPayments[splitIndex].payments;
      //   paymentRequest = { ...paymentRequest, splitPayments: currentSplit, amount: Utils.getSplitTotal(splitPayDetails, splitIndex) };
      // } else {
      //   paymentRequest = { ...paymentRequest, ...clonedSplitPayment };
      // }
      if (isCurrentTip) {
        paymentRequest = { ...paymentRequest, tip: tipAmount };
      }
      // Check if upfront deposit is enabled and update the request accordingly
      if (isEdit) {
        // fir edit case, the split details is in old format and the upfront split will same as only editing not creating new
        paymentRequest.upFrontSplit = splitPayDetails.splitPayments[0].upFrontSplit !== undefined ? splitPayDetails.splitPayments[0].upFrontSplit : (checkUpfrontSplit(splitPayDetails, currentSplitIndex));
      } else {
        paymentRequest.upFrontSplit = bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus && (!bookingDetail.paymentDetails.status || (bookingDetail.paymentDetails.status && bookingDetail.paymentDetails.depositDetails.upfrontDepositStatus && bookingDetail.paymentDetails.depositAmounts.upfrontDepositAmount === 0 && bookingDetail.paymentDetails.depositAmounts.paidAmount === 0)) ? true : false;
      }

      // Make an API request to add/update split payment
      let response;
      if (isEdit) {
        //If payment method is other than link pay then remove splitTip so that it won't update booking
        if (paymentRequest.splitTip) {
          delete paymentRequest.splitTip;
        }
        response = await Asf.user.editSplitPayment(paymentRequest);
      } else {
        response = await Asf.user.addSplitPayment(paymentRequest);
      }

      // Check if response.data exists before accessing its properties
      if (response && response.data) {

        //Dispatch CurrentSplitId
        const id = Utils.getCurrentSplitId(response.data.splitPayments);
        dispatch(setCurrentSplitId(id));

        response.data.isTotalAmountPaid = false;
        response.data.totalPaidAmount = 0;
        response.data.totalSplitAmount = paymentRequest.amount;
        let tempSplit = {};
        // prepare correct JSON to store in redux according to create/ edit response
        tempSplit = {
          isTotalAmountPaid: false,
          totalPaidAmount: 0,
          totalSplitAmount: paymentRequest.amount,
          upFrontSplit: response.data.upFrontSplit,
          splitPayments: [
            {
              splitId: id,
              paymentStatus: 1,
              amount: response.data.amount,
              payments: response.data.splitPayments
            }
          ]
        }

        // Reset NewAplitBalance as already added to split
        dispatch(setNewSplitBalance(0));

        // Find current Split Index and dispatch
        const splitIndex = Utils.getCurrentSplit(tempSplit);
        dispatch(setCurrentSplitIndex(splitIndex));

        // Update split payment details in the Redux store
        dispatch(setSplitPayDetails(tempSplit));

        // Close confirmation dialog and hide the form
        handleConfirmDialog(false);
        handleForVisibility(false);

        // Dispatch Redux
        dispatch(setCurrentSplit(true));
        dispatch(setIsSplit(true));
        dispatch(setIsEdit(false));

        // Check for full payment enabled for upfront booking and update data in database
        if (isFullPay && !isEdit && !editBooking) {
          handleUpdateBooking();
        }

        // Display success message
        enqueueSnackbar(response.message, {
          anchorOrigin: {
            horizontal: 'right',
            vertical: 'top',
          },
          variant: 'success',
        });

      } else {
        throw new Error('Invalid response data.');
      }

      setProcessing(false);
    } catch (error) {
      console.error('Error in handling split payment:', error);

      // Display error message
      enqueueSnackbar('Failed to process split payment. Please try again later.', {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top',
        },
        variant: 'error',
      });

      setProcessing(false);
    }
  };

  {/** This method is to confirm Delete*/ }
  const handleConfirmDelete = () => {
    // store transIds of split transactions that are to be deleted on update operation
    let tempDeleteArray = Utils.copy(deleteArray);
    tempDeleteArray.push(transId);
    dispatch(setDeleteArray(tempDeleteArray));
    setTransId("");

    // delete this transaction from redux and show updated details in UI
    const ini = Utils.copy(splitPayDetails);
    const index = ini && ini.splitPayments && ini.splitPayments.findIndex((split) => split.transId === transId);
    ini.splitPayments.splice(index, 1);
    setInitialValues(ini);
    dispatch(setSplitPayDetails(ini));

    // handleDeleteSplit();  // commented as calling multiple delete on update click
    setOpenDeleteDialog(false);
  }

  /**
 * Handles the process of deleting the split transaction.
 */
  const handleDeleteSplit = async () => {
    setDeleteProcessing(true);
    try {
      // request object
      const req = {
        bookingId: bookingDetail.bookingId,
        itemId: bookingDetail.itemId,
        outletId: bookingDetail.outletId,
        splitId: currentSplitId,
        // transId: transId,
        region: bookingDetail.region,
        bknTimestamp: bookingDetail.start,
        date: bookingDetail.date,
        start: bookingDetail.start,
        removedTransIds: deleteArray,
      };

      // API request to delete the split payment
      const response = await Asf.user.deleteSplit(req);

      // Check if a valid response is received
      if (response && response.status === 200) {

        // Display Confirmation message to user
        enqueueSnackbar(response?.message, {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "success",
        });

        // Update redux values - commented as no longer needed after multiple delete support on update
        // const ini = JSON.parse(JSON.stringify(originalSplit));
        // const index = ini.splitPayments.findIndex((split: any) => split.transId === transId);
        // ini.splitPayments.splice(index, 1);
        // setInitialValues(ini);
        // dispatch(setSplitPayDetails(ini));
        // Update redux values - commented as no longer needed after multiple delete support on update

        // Reset states & stop processing
        setTransId("");
        dispatch(setDeleteArray([]));
        setDeleteProcessing(false);
      } else {
        throw new Error("An error occurred while deleting!");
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
    setDeleteProcessing(false);
  };

  const getAmount = (name) => {
    let total = 0;
    // Check if the Split Redux has old format to support create/ edit operation
    if (!Utils.isNewSplitFormat(splitPayDetails)) {
      if (name === 'total') {
        if (fromEditBooking) {
          let splitAmounts = [];
          for (let i = 0; i < splitPayDetails.splitPayments.length; i++) {
            if (splitPayDetails.splitPayments[i].paymentStatus === 2) {
              splitAmounts.push(splitPayDetails.splitPayments[i].splitAmt);
            }
          }
          total = _.round(_.sum(splitAmounts) + newBalanceAmount, 2);
        } else {
          total = isEdit ? splitPayDetails.totalSplitAmount : (!!payableAmount ? payableAmount : bookingDetail.paymentDetails.depositAmounts.paymentAmount)
        }
      } else if (name === 'split') {
        // Calculate the total amount from splitPayments
        let splitAmounts = [];
        for (let i = 0; i < splitPayDetails.splitPayments.length; i++) {
          splitAmounts.push(splitPayDetails.splitPayments[i].splitAmt ? parseFloat(splitPayDetails.splitPayments[i].splitAmt) : 0);
        }
        total = _.round(_.sum(splitAmounts), 2);
      } else if (name === 'balance') {
        if (fromEditBooking) {
          total = _.round(newBalanceAmount, 2);
        } else {
          let splitTotal = isEdit ? splitPayDetails.totalSplitAmount : (!!payableAmount ? payableAmount : bookingDetail.paymentDetails.depositAmounts.paymentAmount);
          let splitAmounts = [];
          for (let i = 0; i < splitPayDetails.splitPayments.length; i++) {
            splitAmounts.push(splitPayDetails.splitPayments[i].splitAmt ? parseFloat(splitPayDetails.splitPayments[i].splitAmt) : 0);
          }
          total = splitTotal - _.round(_.sum(splitAmounts), 2);
        }
      }
    }

    return Utils.formatPrice(total ? total : 0);
  };

  return (
    <>
      <Formik
        enableReinitialize
        initialValues={initialValues}
        innerRef={formRef}
        validationSchema={
          Yup.object().shape({
            splitPayments:
              Yup.array()
                .of(
                  Yup.object().shape({
                    customerDetails:
                      Yup.object().shape({
                        name: Yup.string()
                          .trim('Name cannot include leading and trailing spaces')
                          .strict(true)
                          .min(2, 'Must be 2 characters or more'),
                        // .required('Name is required'),
                        // phone: Yup.string()
                        //   .matches(phoneRegex, 'Please enter valid mobile number')
                        //   .required('Phone Number is required'),
                        // email: Yup.string()
                        //   .email('Invalid email')
                        //   .required('Email is required')
                        email: Yup.string().email('Invalid email'),
                        //   is: (phone) => !phone,
                        //   then: Yup.string().required('Email is required')
                        // }),
                        phone: Yup.string().matches(phoneRegex, 'Invalid phone number')
                        //   is: (email) => !email,
                        //   then: Yup.string().required('Phone Number is required')
                        // }),
                        // }, [['phone', 'email'], ['email', 'phone']])
                      })
                  })
                )
          })
        }
        onSubmit={
          async (values, {
            setErrors,
            setStatus,
            setSubmitting
          }): Promise<void> => {
            try {
              if (values) {
                console.log('values', values);
                handleSplitPayment();
              }
              // NOTE: Make API request
            } catch (err) {
              console.error(err);
              handleConfirmDialog(false);
              setStatus({ success: false });
              setErrors({ submit: err.message });
              setSubmitting(false);
            }
          }}
      >
        {({
          errors,
          handleBlur,
          setFieldValue,
          handleChange,
          handleSubmit,
          isSubmitting,
          touched,
          values
        }): JSX.Element => (
          <Box width="900px" sx={{ p: 2 }} >
            <form
              onSubmit={handleSubmit}
              {...props}
            >
              {errors.submit && (
                <Box sx={{ mt: 3 }}>
                  <FormHelperText error>
                    {errors.submit}
                  </FormHelperText>
                </Box>
              )}
              <ConfirmDialogNew
                cancelText={t('button.cancel')}
                color="success"
                okText={t('button.confirm')}
                open={isConfirmOpen}
                title={t('splitPayment.confirmTitle')}
                handleClose={() => handleConfirmDialog(false)}
                handleOk={() => handleSplitConfirm()}
                isLoading={isProcessing}
                icon
              >
                <Typography variant='h6'>{t('splitPayment.confirmMsgTitle')}</Typography>
                <Typography variant='body1'>{t('splitPayment.confirmMsgBody')}</Typography>
              </ConfirmDialogNew>

              {/* Delete Confirmation Dialog */}
              <ConfirmDialogNew
                cancelText={t('button.cancel')}
                color="error"
                okText={t('button.confirm')}
                open={openDeleteDialog}
                title={t('splitPayment.deleteTitle')}
                handleClose={() => setOpenDeleteDialog(false)}
                handleOk={() => (handleConfirmDelete())}
                isLoading={isDeleteProcessing}
                icon
              >
                <Typography variant='h6'>{t('splitPayment.deleteConfirmMgsTitle')}</Typography>
                <Typography variant='body1'>{t('splitPayment.deleteConfirmMsgBody')}</Typography>
              </ConfirmDialogNew>
              {/* Delete Confirmation Dialog */}

              <Grid container md={12}>

                <Grid item>
                  <Box sx={{ mb: '16px', display: 'inline-block', mr: 3, backgroundColor: settings.theme && (settings.theme === 'DARK' || settings.theme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', py: 2, px: 3 }}>
                    <Grid container alignItems="center" spacing={3}>
                      <Grid item>
                        <TotalIcon color="primary" sx={{ fontSize: 40 }} />
                      </Grid>
                      <Grid item>
                        <Typography variant='body2'>{t('splitPayment.payableAmount')}</Typography>
                        <Typography variant='h6' color={'textPrimary'}>${getAmount('total')}</Typography>
                      </Grid>
                    </Grid>
                  </Box>
                </Grid>
                <Grid item>
                  <Box sx={{ mb: '16px', display: 'inline-block', mr: 3, backgroundColor: settings.theme && (settings.theme === 'DARK' || settings.theme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', py: 2, px: 3 }}>
                    <Grid container alignItems="center" spacing={3}>
                      <Grid item>
                        <SplitICon color="primary" sx={{ fontSize: 40 }} />
                      </Grid>
                      <Grid item>
                        <Typography variant='body2'>{t('splitPayment.splitAmt')}</Typography>
                        <Typography variant='h6' color={'textPrimary'}>${getAmount('split')}</Typography>
                      </Grid>
                    </Grid>
                  </Box>
                </Grid>
                <Grid item>
                  <Box sx={{ mb: '16px', display: 'inline-block', mr: 3, backgroundColor: settings.theme && (settings.theme === 'DARK' || settings.theme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px', py: 2, px: 3 }}>
                    <Grid container alignItems="center" spacing={3}>
                      <Grid item>
                        <BalanceIcon color="error" sx={{ fontSize: 40 }} />
                      </Grid>
                      <Grid item>
                        <Typography variant='body2'>{fromEditBooking || (isEdit && newSplitBalance) ? t('splitPayment.editBalance') : t('splitPayment.balance')}</Typography>
                        <Typography variant='h6' color={'textPrimary'}>${getAmount('balance')}</Typography>
                      </Grid>
                    </Grid>
                  </Box>
                </Grid>
              </Grid>

              {values && values.splitPayments && values.splitPayments.length && values.splitPayments.map((cust: any, i) => (
                <Grid
                  container
                  spacing={2}
                  md={12}
                  sx={{ mb: 2 }}
                >
                  <Grid
                    item
                    md={3}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Name"
                      name={`splitPayments.${i}.customerDetails.name`}
                      onBlur={handleBlur}
                      error={touched.splitPayments && errors.splitPayments && touched.splitPayments[i] && errors.splitPayments[i] && touched.splitPayments[i].customerDetails && errors.splitPayments[i].customerDetails && errors.splitPayments[i] ? Boolean(touched.splitPayments[i].customerDetails.name && errors.splitPayments[i].customerDetails.name) : null}
                      helperText={touched.splitPayments && errors.splitPayments && touched.splitPayments[i] && errors.splitPayments[i] && touched.splitPayments[i].customerDetails && errors.splitPayments[i].customerDetails && errors.splitPayments[i] ? (touched.splitPayments[i].customerDetails.name && errors.splitPayments[i].customerDetails.name) : null}
                      onChange={(e) => handleFormChange(e, 'name', i, handleChange)}
                      value={cust && cust.customerDetails && cust.customerDetails.name}
                      variant="outlined"
                      disabled={cust.paymentStatus === 2}
                    />
                  </Grid>
                  <Grid
                    item
                    md={3}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Email"
                      name={`splitPayments.${i}.customerDetails.email`}
                      onChange={(e) => handleFormChange(e, 'email', i, handleChange)}
                      value={cust && cust.customerDetails && cust.customerDetails.email}
                      variant="outlined"
                      onBlur={handleBlur}
                      disabled={cust.paymentStatus === 2}
                      error={touched.splitPayments && errors.splitPayments && touched.splitPayments[i] && errors.splitPayments[i] && touched.splitPayments[i].customerDetails && errors.splitPayments[i].customerDetails && errors.splitPayments[i] ? Boolean(touched.splitPayments[i].customerDetails.email && errors.splitPayments[i].customerDetails.email) : null}
                      helperText={touched.splitPayments && errors.splitPayments && touched.splitPayments[i] && errors.splitPayments[i] && touched.splitPayments[i].customerDetails && errors.splitPayments[i].customerDetails && errors.splitPayments[i] ? (touched.splitPayments[i].customerDetails.email && errors.splitPayments[i].customerDetails.email) : null}
                    />
                  </Grid>
                  <Grid
                    item
                    md={3}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Phone"
                      name={`splitPayments.${i}.customerDetails.phone`}
                      onChange={(e) => handleFormChange(e, 'phone', i, handleChange)}
                      value={cust && cust.customerDetails && cust.customerDetails.phone}
                      variant="outlined"
                      onBlur={handleBlur}
                      disabled={cust.paymentStatus === 2}
                      error={touched.splitPayments && errors.splitPayments && touched.splitPayments[i] && errors.splitPayments[i] && touched.splitPayments[i].customerDetails && errors.splitPayments[i].customerDetails && errors.splitPayments[i] ? Boolean(touched.splitPayments[i].customerDetails.phone && errors.splitPayments[i].customerDetails.phone) : null}
                      helperText={touched.splitPayments && errors.splitPayments && touched.splitPayments[i] && errors.splitPayments[i] && touched.splitPayments[i].customerDetails && errors.splitPayments[i].customerDetails && errors.splitPayments[i] ? (touched.splitPayments[i].customerDetails.phone && errors.splitPayments[i].customerDetails.phone) : null}
                    />
                  </Grid>
                  <Grid
                    item
                    md={2}
                  >
                    <TextField
                      autoComplete="off"
                      fullWidth
                      label="Amount"
                      name={`splitPayments.${i}.splitAmt`}
                      onBlur={handleBlur}
                      error={Boolean(touched.splitAmt && errors.splitAmt)}
                      helperText={(touched.splitAmt && errors.splitAmt)}
                      onChange={(e) => handleFormChange(e, 'amount', i, handleChange)}
                      value={cust && cust && cust.splitAmt}
                      variant="outlined"
                      type="number"
                      disabled={cust.paymentStatus === 2}
                    />
                    {cust.paymentStatus === 2 ? <Typography sx={{ ml: 1 }}>Paid!</Typography> : null}
                  </Grid>
                  {i !== 0 && (!isEdit || isEdit && cust.paymentStatus === 1) ? (
                    <Grid
                      item
                      md={1}
                    >
                      <IconButton
                        onClick={() => handleDeleteCustomer(i, values)}
                        color="secondary"
                      >
                        <TrashIcon fontSize="medium" sx={{ mt: 2 }} />
                      </IconButton>
                    </Grid>
                  )
                    : null}
                  {i === 0 ? (
                    <Grid
                      item
                      md={1}
                      sx={{ ml: 0, mt: 2 }}
                    >
                      <Button
                        variant="outlined"
                        type="button"
                        onClick={() => handleAddCustomer(values)}
                        size="small"
                        startIcon={<PlusIcon />}
                      >
                        Add
                      </Button>
                    </Grid>
                  )
                    : null}
                </Grid>
              ))}
              <Divider />
            </form>
          </Box>
        )}
      </Formik >
    </>
  );
};

export default SplitPaymentForm;