import React, { useState, useRef } from "react";
import { useDispatch, useSelector } from 'src/store';
import { setBookingDetail } from '../../../../slices/calendar';
import { ConfirmDialogNew } from "src/components/common";
import { useTranslation } from "react-i18next";
import { setAdjustmentInitialValues, setOpenMAForm } from 'src/slices/payment';
import IconButtonWithText from "src/components/common/IconButtonText";
import { manualAdjustmentJson } from "src/utils/InitialValues";
import { Box, Button, Divider, FormControl, FormHelperText, Grid, InputBase, MenuItem, Paper, Select, TextField, Typography } from "@material-ui/core";
import { adjustmentOptions } from "src/utils/SelectOptions";
import { Formik } from "formik";
import { Utils } from "src/services/Utils";
import * as Yup from 'yup';

const defaultTips = [5, 10, 15, 20, 25];

const ManualAdjustment = (props: any) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const formRef = useRef(null);
  const { payableAmount, showError } = props;
  const { bookingDetail } = useSelector((state) => state.calendar);
  const { maDetails, adjustmentInitialValues, openMAForm } = useSelector((state) => state.payment);
  const [initialValues, setInitialValues] = useState<any>(manualAdjustmentJson);

  const handleAmounts = (e, handleChange) => {
    // reset manual adjustment amount if adjustmentdirection or adjustedvalue is changed
    if (adjustmentInitialValues && adjustmentInitialValues.amount !== undefined) {
      dispatch(setAdjustmentInitialValues({ ...adjustmentInitialValues, amount: undefined }));
    }

    handleChange(e);
  };

  const getAmount = (values) => {
    let amount = 0;
    let total = bookingDetail && bookingDetail.paymentDetails && bookingDetail.paymentDetails.depositAmounts && bookingDetail.paymentDetails.depositAmounts.promoAppliedStatus ? bookingDetail.paymentDetails.depositAmounts.grandTotalWDiscount : bookingDetail.paymentDetails.depositAmounts.grandTotalWAddonWTip;
    //adjustmentType => 1,2  //perc, flat,
    if (parseInt(values.adjustmentType) === 1) {
      amount = (total * values.adjustedValue) / 100;
    } else if (parseInt(values.adjustmentType) === 2) {
      amount = values.adjustedValue;
    }

    return amount;
  };

  const handleAdjustments = (values) => {
    const amount = getAmount(values);
    let preBalance = bookingDetail.paymentDetails.isTipIncluded && payableAmount ? payableAmount : bookingDetail.paymentDetails.depositAmounts.balance;
    let bTotal = bookingDetail.paymentDetails.isTipIncluded ? bookingDetail.paymentDetails.depositAmounts.bookingTotal + bookingDetail.paymentDetails.depositAmounts.tip : bookingDetail.paymentDetails.depositAmounts.bookingTotal;
    let iniValues = JSON.parse(JSON.stringify(values));
    iniValues.adjustmentType = parseInt(values.adjustmentType);
    iniValues.adjustmentDirection = parseInt(values.adjustmentDirection);
    iniValues.amount = Utils.getRoundedPrice(amount, 2);
    iniValues.adjustedValue = Utils.getRoundedPrice(values.adjustedValue, 2);
    iniValues.prevBalance = bookingDetail.paymentDetails.depositAmounts.balance;
    iniValues.balance = iniValues.adjustmentDirection === 1 ? bookingDetail.paymentDetails.depositAmounts.balance + amount : bookingDetail.paymentDetails.depositAmounts.balance - amount;
    iniValues.prevBookingTotal = bookingDetail.paymentDetails.depositAmounts.bookingTotal;
    if (iniValues.adjustmentDirection === 1) {
      iniValues.bookingTotal = bookingDetail.paymentDetails.depositAmounts.bookingTotal + amount;
    } else {
      //fix 1883 start
      let giftCardDetails = bookingDetail.paymentDetails.giftCardDetails;
      let discountFromTotal = amount;
      if (giftCardDetails && giftCardDetails.length) {
        for (const gcDetail of giftCardDetails) {
          if (discountFromTotal && gcDetail.giftCardPoolAmount >= discountFromTotal) {
            if (bookingDetail.paymentDetails.depositAmounts.balance) {
              discountFromTotal = amount;
            } else {
              discountFromTotal = 0;
              continue;
            }
          }
          if (discountFromTotal && gcDetail.giftCardPoolAmount && gcDetail.giftCardPoolAmount < discountFromTotal) {
            discountFromTotal = discountFromTotal - gcDetail.giftCardPoolAmount; //10
          }
        }
      }
      iniValues.bookingTotal = (bookingDetail.paymentDetails.depositAmounts.bookingTotal - discountFromTotal < 0 ? 0 : bookingDetail.paymentDetails.depositAmounts.bookingTotal - discountFromTotal);
      //fix 1883 end
    }
    // iniValues.bookingTotal = iniValues.adjustmentDirection === 1 ? bookingDetail.paymentDetails.depositAmounts.bookingTotal + amount : (bookingDetail.paymentDetails.depositAmounts.bookingTotal - amount < 0 ? 0 : bookingDetail.paymentDetails.depositAmounts.bookingTotal - amount); //before fix 1883
    dispatch(setAdjustmentInitialValues(iniValues))
  };

  const disableSave = (values) => {
    // adjusted value should not be less than 0
    if (values.adjustedValue < 0 || !values.adjustedValue) {
      return true;
      // adjustment type should not be empty
    } else if (!values.adjustmentType) {
      return true;
      // if adjusted values is on %, it should be more than 100
    } else if (parseInt(values.adjustmentType) === 1 && parseFloat(values.adjustedValue) > 100) {
      return true;
    }

    return false;
  };

  return (
    <>
      <Formik
        enableReinitialize
        initialValues={initialValues}
        innerRef={formRef}
        validationSchema={
          Yup.object().shape({
            name: Yup.string()
              .trim('Name cannot include leading and trailing spaces')
              .strict(true)
              .min(2, 'Must be 2 characters or more')
              .required('Name is required'),
            desc: Yup.string()
              .min(2, 'Must be 2 characters or more')
              .trim('Name cannot include leading and trailing spaces'),
            adjustmentDirection: Yup.string().test('adjustmentDirection', 'Adjustment Type is required', function (value) {
              if (value && value !== '0') {
                return true;
              }
              return false;
            }),
          })
        }
        onSubmit={async (values, {
          setErrors,
          setStatus,
          setSubmitting
        }): Promise<void> => {
          try {
            console.log('values', values);
            handleAdjustments(values); //fix 1818
            // NOTE: Make API request
          } catch (err) {
            console.error(err);
            setStatus({ success: false });
            setErrors({ submit: err.message });
            setSubmitting(false);
          }
        }}
      >
        {({
          errors,
          handleBlur,
          handleChange,
          handleSubmit,
          isSubmitting,
          touched,
          values
        }): JSX.Element => (
          <Box width="480px" sx={{ p: 3 }} >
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
              {console.log('values', values, adjustmentInitialValues)}
              <Grid md={12} sx={{ mb: 1 }}>
                <Typography variant='subtitle1' color="textSecondary">Enter Name</Typography>
              </Grid>
              <Grid item md={12} sx={{ mb: 2 }} >
                <TextField
                  autoComplete="off"
                  fullWidth
                  name="name"
                  onChange={handleChange}
                  value={values.name}
                  variant="outlined"
                  className="square-textField"
                  onBlur={handleBlur}
                  error={Boolean(touched.name && errors.name)}
                  helperText={(touched.name && errors.name)}
                />
              </Grid>
              <Grid md={12} sx={{ mb: 1 }}>
                <Typography variant='subtitle1' color="textSecondary">Enter Description</Typography>
              </Grid>
              <Grid item md={12} sx={{ mb: 2 }}>
                <TextField
                  autoComplete="off"
                  fullWidth
                  name="desc"
                  onChange={handleChange}
                  value={values.desc}
                  variant="outlined"
                  className="square-textField"
                />
              </Grid>
              <Grid md={12} sx={{ mb: 1 }}>
                <Typography variant='subtitle1' color="textSecondary">Choose Type of Adjustment</Typography>
              </Grid>
              <Grid md={12} sx={{ mb: 2 }}>
                <TextField
                  fullWidth
                  label=""
                  name="adjustmentDirection"
                  className="square-textField"
                  onChange={(event) => handleChange(event)}
                  select
                  SelectProps={{ native: true }}
                  value={values.adjustmentDirection}
                  variant="outlined"
                  onBlur={handleBlur}
                  error={Boolean(touched.adjustmentDirection && errors.adjustmentDirection)}
                  helperText={(touched.adjustmentDirection && errors.adjustmentDirection)}
                >
                  <option
                    key={0}
                    value={0}
                  >
                    Select
                  </option>
                  {adjustmentOptions.map((status) => (
                    <option
                      key={status.value}
                      value={status.value}
                    >
                      {status.label}
                    </option>
                  ))}
                </TextField>
              </Grid>
              <Grid md={12} sx={{ mb: 1 }}>
                <Typography variant='subtitle1' color="textSecondary">Enter Amount in Flat/ Percent</Typography>
              </Grid>
              <Grid md={12} item sx={{ mb: 1 }} >
                <Paper
                  variant="outlined"
                  // component="form"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    borderRadius: '6px',
                    width: '365px',
                  }}
                >
                  <FormControl variant="standard" sx={{ m: 1, width: 50 }}>
                    <Select
                      labelId="amount-symbol"
                      id="amount-symbol"
                      value={values.adjustmentType}
                      name="adjustmentType"
                      onChange={(e) => handleAmounts(e, handleChange)}
                      // label="refundSymbol"
                      className='no-border-bottom'
                    >
                      <MenuItem value="">
                        <em>None</em>
                      </MenuItem>
                      <MenuItem value="2">$</MenuItem>
                      <MenuItem value="1">%</MenuItem>
                    </Select>
                  </FormControl>
                  <Divider orientation="vertical" sx={{ mr: 1, height: 30 }} />
                  <InputBase
                    fullWidth
                    autoComplete="off"
                    placeholder="Amount"
                    name="adjustedValue"
                    value={values.adjustedValue}
                    onChange={(e) => handleAmounts(e, handleChange)}
                    type="number"
                    inputProps={{ inputProps: { max: 100, min: 0 } }}
                  />
                </Paper>
                <Button
                  sx={{ px: 0, mx: 0, display: 'inline-block' }}
                  disabled={disableSave(values)}
                  // onClick={() => handleAdjustments(values, errors)} //fix 1818
                  type="submit"
                  size="medium">
                  Save
                </Button>
              </Grid>
              {showError && <Grid md={12} sx={{ mb: 1 }}>
                <Typography variant='body1' color="error">{`Discounts cannot be more than ${bookingDetail.paymentDetails.depositAmounts.balance === 0 ? `Total Paid Amount` : `Grand Total`}`}</Typography>
              </Grid>}
            </form>
          </Box>
        )}
      </Formik >
    </>
  );
};

export default ManualAdjustment;