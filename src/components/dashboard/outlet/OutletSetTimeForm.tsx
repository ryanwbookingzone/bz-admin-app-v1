import React, { FC, useEffect, useState, useRef } from 'react';
import { Formik } from 'formik';
import { useSnackbar } from 'notistack';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  FormHelperText,
  Grid,
  TextField,
  Typography
} from '@material-ui/core';
import { DesktopTimePicker, LoadingButton } from '@material-ui/lab';
import { Asf } from 'src/services';
import { Spinner } from '../../common';
import BzTimePicker from 'src/components/common/BzTimePicker';
import moment from 'moment';
import { Utils } from 'src/services/Utils';

const iniValues = {
  sameForAll: false,
  showTimes: true,
  timings: [
    {
      day: 'Monday',
      openTime: new Date(),
      closeTime: new Date(),
      status: false
    },
    {
      day: 'Tuesday',
      openTime: new Date(),
      closeTime: new Date(),
      status: false
    },
    {
      day: 'Wednesday',
      openTime: new Date(),
      closeTime: new Date(),
      status: false
    },
    {
      day: 'Thursday',
      openTime: new Date(),
      closeTime: new Date(),
      status: false
    },
    {
      day: 'Friday',
      openTime: new Date(),
      closeTime: new Date(),
      status: false
    },
    {
      day: 'Saturday',
      openTime: new Date(),
      closeTime: new Date(),
      status: false
    },
    {
      day: 'Sunday',
      openTime: new Date(),
      closeTime: new Date(),
      status: false
    },
  ],
  submit: null
};

interface OutletSetTimeFormProps {
  handleClose?: () => void;
  detail: any;
  getOutletDetail: (busId) => void;
  // edit: boolean;
}

const OutletSetTimeForm: FC<OutletSetTimeFormProps> = (props: OutletSetTimeFormProps) => {
  const { handleClose, detail, getOutletDetail } = props;
  const { enqueueSnackbar } = useSnackbar();
  const [same, setSame] = useState<any>(detail.timingDetails?.sameForAll);
  const [initialValues, setInitialValues] = useState(iniValues);
  const [isLoading, setIsLoading] = useState(false);
  const [toTime, setToTime] = useState(null);
  const formRef = useRef(null);
  const [fromTime, setFromTime] = useState(null);
  const [showBizHours, setShowBizHours] = useState<any>(true);
  console.log(setSame);

  useEffect(() => {
    if (detail && detail.timingDetails && detail.timingDetails.timings) {
      setToTime(detail.timingDetails?.timings[0].closeTime);
      setFromTime(detail.timingDetails?.timings[0]?.openTime);
    }
  }, []);

  useEffect(() => {
    if (detail.timingDetails?.showTimes !== undefined) {
      setShowBizHours(detail.timingDetails?.showTimes);
    }
  }, [detail]);

  const handleCheck = () => {
    if (fromTime === null || '') {
      setFromTime(detail.timingDetails.timings[0].openTime);
    }
    if (toTime === null || '') {
      setToTime(detail.timingDetails.timings[0].closeTime);
    }
    if (same) {
      // setSame(false);
      const event = {
        currentTarget: {
          name: 'sameForAll',
          // checked: false,
          value: false
        }
      };
      formRef.current?.handleChange(event);
      setSame(event.currentTarget.value);
    } else {
      // setSame(true);
      const event = {
        currentTarget: {
          name: 'sameForAll',
          // checked: true,
          value: true
        }
      };
      formRef.current?.handleChange(event);
      setSame(event.currentTarget.value);
      iniValues.timings.forEach((time, i) => {
        const e = {
          currentTarget: {
            name: `timings.${i}.closeTime`,
            value: toTime
          }
        };
        // console.log(e);
        formRef.current?.handleChange(e);
      });
      iniValues.timings.forEach((time, i) => {
        const e = {
          currentTarget: {
            name: `timings.${i}.openTime`,
            value: fromTime
          }
        };
        // console.log(e);
        formRef.current?.handleChange(e);
      });
    }
  };

  useEffect(() => {
    if (detail.timings && detail.timings.timings) {
      setInitialValues(detail.timings);
    } else if (detail.timingDetails && detail.timingDetails.timings) {
      setInitialValues(detail.timingDetails);
    } else {
      setInitialValues(iniValues);
    }
  }, [detail, same, toTime, fromTime, showBizHours]);

  const checkCorrectTime = (time, i, key) => {
    let tempOpenTime;
    let tempCloseTime;
    if (key === 'open') {
      tempOpenTime = time;
      tempCloseTime = initialValues.timings[i].closeTime;
    } else if (key === 'close') {
      tempOpenTime = initialValues.timings[i].openTime;
      tempCloseTime = time;
    }
    const openhour = moment(tempOpenTime).hours();
    const closehour = moment(tempCloseTime).hours();
    const openMin = moment(tempOpenTime).minutes();
    const closeMin = moment(tempCloseTime).minutes();
    const om = Utils.getTimeInMinutes(openhour, openMin);
    const cm = Utils.getTimeInMinutes(closehour, closeMin);
    if (om > cm) {
      return false;
    }
    return true;
  }

  const handleCloseTimeChange = (handleChange, name, time, i) => {
    // removed 24 hour validation
    // if (!checkCorrectTime(time, i, 'close')) {
    //   errorMsgs[i] = 'Invalid closing time, Please check opening time';
    //   setErrorMsgs(errorMsgs);
    // } else {
    //   if ((errorMsgs !== null || errorMsgs !== undefined) && errorMsgs[i]) {
    //     delete errorMsgs[i];
    //     setErrorMsgs(errorMsgs);
    //   }
    // }
    if (same) {
      const e = {
        currentTarget: {
          name,
          value: toTime
        }
      };
      console.log(e);
      handleChange(e);
    } else {
      const e = {
        currentTarget: {
          name,
          value: time
        }
      };
      console.log(e);
      handleChange(e);
      if (i === 0) {
        setToTime(e.currentTarget.value);
      }
    }
  };

  const handleOpenTimeChange = (handleChange, name, time, i) => {
    // removed 24 hour validation
    // if (!checkCorrectTime(time, i, 'open')) {
    //   errorMsgs[i] = 'Invalid closing time, Please check opening time';
    //   setErrorMsgs(errorMsgs);
    // } else {
    //   if ((errorMsgs !== null || errorMsgs !== undefined) && errorMsgs[i]) {
    //     delete errorMsgs[i];
    //     setErrorMsgs(errorMsgs);
    //   }
    // }
    if (same) {
      const e = {
        currentTarget: {
          name,
          value: fromTime
        }
      };
      console.log(e);
      handleChange(e);
    } else {
      const e = {
        currentTarget: {
          name,
          value: time
        }
      };
      console.log(e);
      handleChange(e);
      // setFromTime(e.currentTarget.value);
      if (i === 0) {
        setFromTime(e.currentTarget.value);
      }
    }
  };

  const handleOutletTime = async (values: any, setStatus, setSubmitting, setErrors) => {
    setIsLoading(true);
    try {
      let response;
      if (detail.id) {
        response = await Asf.user.updateOutlet({ ...detail, timingDetails: values }, detail.businessId, detail.id);
        console.log('response = ', response);
        getOutletDetail(detail.businessId);
      }
      setStatus({ success: true });
      setSubmitting(false);
      enqueueSnackbar(response && response.message, {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
      handleClose();
    } catch (error) {
      console.log('Error', error);
      setErrors({ submit: error.message });
      setSubmitting(false);
      handleClose();
    }
    setIsLoading(false);
    getOutletDetail(detail.businessId);
  };

  const handleShowTimes = (value) => {
    const event = {
      currentTarget: {
        name: 'showTimes',
        // checked: true,
        value: value
      }
    };
    formRef.current?.handleChange(event);
    setShowBizHours(event.currentTarget.value);
  };

  return (
    <>
      {/* <Spinner show={isLoading} /> */}
      <Formik
        enableReinitialize
        innerRef={formRef}
        initialValues={initialValues}
        onSubmit={async (values, {
          setErrors,
          setStatus,
          setSubmitting
        }): Promise<void> => {
          // if (Object.keys(errorMsgs).length !== 0) {
          //   return;
          // }
          console.log(values);
          try {
            console.log(values);
            // NOTE: Make API request
            if (detail.id) {
              handleOutletTime(values, setStatus, setSubmitting, setErrors);
            } else {
              throw new Error('Missing required ids');
            }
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
          handleChange,
          handleSubmit,
          isSubmitting,
          values
        }): JSX.Element => (
          <>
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
              <Box minWidth='650px' >
                <Grid>
                  <Box
                    sx={{
                      m: 2
                    }}
                  >
                    <FormControlLabel
                      control={(
                        <Checkbox
                          onChange={handleCheck}
                          name="sameForAll"
                          color="primary"
                          checked={same}
                          value={values.sameForAll}
                          disabled={(values.timings[0].openTime && values.timings[0].closeTime) === null}
                        />
                      )}
                      label="Same for all"
                    />
                    <FormControlLabel
                      control={(
                        <Checkbox
                          onChange={(e) => handleShowTimes(e.target.checked)}
                          name="showTimes"
                          color="primary"
                          checked={showBizHours}
                          value={values.showTimes}
                        />
                      )}
                      label="Show Times in PWA"
                    />
                    {/* <Button
                    color="primary"
                    disabled={isSubmitting}
                    type="submit"
                    variant="contained"
                    sx={{
                      float: 'right'
                    }}
                  >
                    {values.timings ? 'Update' : 'Save'}
                  </Button> */}
                    <LoadingButton
                      color="primary"
                      // disabled={edit}
                      size="medium"
                      type="submit"
                      variant="contained"
                      sx={{
                        float: 'right'
                      }}
                      pending={isLoading}
                    >
                      {values.timings ? 'Update' : 'Save'}
                    </LoadingButton>
                  </Box>
                </Grid>
                <Divider />
                <Grid>
                  <Grid
                    container
                    spacing={2}
                  >
                    <Grid
                      item
                      md
                      sx={{ m: 2 }}
                    >
                      {values.timings && values.timings.map((time, i) => (
                        <>
                          <Box>
                            <Grid
                              container
                              item
                              md
                              spacing={2}
                              sx={{ py: 2 }}
                            >
                              <Grid
                                item
                                md={2}
                              >
                                <Typography
                                  color="text"
                                  variant="subtitle2"
                                  fontWeight="fontWeightMedium"
                                  fontSize={16}
                                >
                                  {time.day}
                                </Typography>
                              </Grid>
                              <Grid
                                item
                                md={4}
                              // sx={{ py: 2 }}
                              >
                                <BzTimePicker handleTimePickerChange={(newTime) => handleOpenTimeChange(handleChange, `timings.${i}.openTime`, newTime, i)} value={same ? fromTime : time.openTime} borderStyle='rounded' />
                                {/* <DesktopTimePicker
                                label="From"
                                onChange={(newTime) => handleOpenTimeChange(handleChange, `timings.${i}.openTime`, newTime, i)}
                                // onChange={(newTime) => { setFromTime(newTime); }}
                                renderInput={(inputProps) => (
                                  <TextField
                                    {...inputProps}
                                    variant="outlined"
                                    helperText=""
                                    error={false}
                                  />
                                )}
                                value={same ? fromTime : time.openTime}
                              /> */}
                              </Grid>
                              <Grid
                                item
                                md={4}
                              // sx={{ mb: 2 }}
                              >
                                <BzTimePicker
                                  handleTimePickerChange={(newTime) => handleCloseTimeChange(handleChange, `timings.${i}.closeTime`, newTime, i)}
                                  value={same ? toTime : time.closeTime}
                                  // error={errorMsgs[i]}
                                  borderStyle='rounded'
                                />
                                {/* <DesktopTimePicker
                                label="To"
                                onChange={(newTime) => handleCloseTimeChange(handleChange, `timings.${i}.closeTime`, newTime, i)}
                                // onChange={(newTime) => { setToTime(newTime); }}
                                renderInput={(inputProps) => (
                                  <TextField
                                    {...inputProps}
                                    variant="outlined"
                                    helperText=""
                                    error={false}
                                  />
                                )}
                                value={same ? toTime : time.closeTime}
                              /> */}
                              </Grid>
                              <Grid
                                item
                                md={1}
                                sx={{ mb: 2 }}
                              >
                                <FormControlLabel
                                  control={(
                                    <Checkbox
                                      onChange={handleChange}
                                      name={`timings.${i}.status`}
                                      color="primary"
                                      disabled={same}
                                      checked={time.status}
                                    />
                                  )}
                                  label="Closed"
                                />
                              </Grid>
                            </Grid>
                          </Box>
                          <Divider />
                        </>
                      ))}
                    </Grid>
                  </Grid>
                </Grid>
              </Box>
            </form>
          </>
        )}
      </Formik>
    </>
  );
};

export default OutletSetTimeForm;
