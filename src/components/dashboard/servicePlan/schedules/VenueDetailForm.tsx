import { Box, Button, Grid, IconButton, TextField, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'src/store';
import type { FC } from 'react';
import PlusIcon from '../../../../icons/Plus';
import TrashIcon from '../../../../icons/Trash';
import { bookingJson } from 'src/utils/ServicesJson';
import { Utils } from 'src/services/Utils';
import { setScheduleUpdate } from 'src/slices/serviceItem';
import { handleScheduleRedux } from '../BuyNowUtils';

interface VenueDetailFormProps {
  venueList: any;
  formProps: any;
}

const VenueDetailForm: FC<VenueDetailFormProps> = (props: VenueDetailFormProps) => {
  const dispatch = useDispatch();
  const { venueList, formProps } = props;
  const { values, handleChange, setFieldValue, handleInitialValues, onDelete } = formProps;
  const { isNewPlan, index, type, scheduleTypeIndex, buyNowErrors, scheduleUpdate, isEdit } = useSelector((state) => state.serviceItem);
  const [resType, setResType] = useState([]);
  const [venueCount, setVenueCount] = useState([]);
  const [fromMsg, setFromMsg] = useState<string>('');
  const [errorCount, setErrorCount] = useState<string>('');
  const [fromError, setFromError] = useState<boolean>(false);
  const [assignBooking, setAssignBooking] = useState<any[]>();
  const [venueError, setVenueError] = useState([]);
  const venueOptions = venueList.venueOptions;
  const serviceDescriptionOptions = venueList.serviceDescriptionOptions;
  const bookingDetail = venueList.bookingType;
  const schedule = isNewPlan ? (type === 'singleDates' ? values.schedules[index].singleDates[scheduleTypeIndex ? scheduleTypeIndex : 0] : values.schedules[index].dateRange[0]) : values.schedules[index];

  useEffect(() => {
    updateVenue();
    if (schedule) {
      setAssignBooking(schedule.venueDetail);
    }
  }, []);

  useEffect(() => {
    if (buyNowErrors && Object.keys(buyNowErrors).length) {
      if (type === 'dateRange') {
        setVenueError(buyNowErrors?.schedules[index]?.dateRange[0]?.venueDetail);
      } else if (type === 'singleDates') {
        setVenueError(buyNowErrors?.schedules[index]?.singleDates[scheduleTypeIndex]?.venueDetail);
      }
    }
  }, [buyNowErrors, index, type]);

  const getFieldName = (name: string, j: number) => {
    // Set FieldName according to new date schedule changes
    if (isNewPlan) {
      if (name === 'serviceCategory') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.venueDetail.${j}.serviceCategory`;
      } else if (name === 'venueType') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.venueDetail.${j}.venueType`;
      } else if (name === 'serviceDescription') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.venueDetail.${j}.serviceDescription`;
      } else if (name === 'bookingType') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.venueDetail.${j}.bookingType`;
      } else if (name === 'from') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.venueDetail.${j}.from`;
      } else if (name === 'to') {
        return `schedules.${index}.${type}.${scheduleTypeIndex}.venueDetail.${j}.to`;
      }
    }
    // Set FieldName according to old schedule data
    else {
      if (name === 'serviceCategory') {
        return `schedules.${index}.venueDetail.${j}.serviceCategory`;
      } else if (name === 'price') {
        return `schedules.${index}.venueDetail.${j}.venueType`;
      } else if (name === 'serviceDescription') {
        return `schedules.${index}.venueDetail.${j}.serviceDescription`;
      } else if (name === 'bookingType') {
        return `schedules.${index}.venueDetail.${j}.bookingType`;
      } else if (name === 'from') {
        return `schedules.${index}.venueDetail.${j}.from`;
      } else if (name === 'to') {
        return `schedules.${index}.venueDetail.${j}.to`;
      }
    }
  };

  //This is to fill in the venue details form on plan-edit
  const updateVenue = () => {
    let tDesc = venueCount ? venueCount : [];
    bookingDetail && bookingDetail.forEach((booking, i) => {
      const temp = [];
      for (let i = booking.from; i <= booking.to; i++) {
        temp.push(i);
      }
      const des = bookingDetail[i].serviceDescription;
      const cat = bookingDetail[i].serviceCategory;
      const venue = bookingDetail[i].venueType;
      if (tDesc && tDesc.length && tDesc[`${cat}-${venue}-${des}`]) {
        tDesc[`${cat}-${venue}-${des}`] = [...tDesc[`${cat}-${venue}-${des}`], temp];
      } else {
        tDesc[`${cat}-${venue}-${des}`] = temp;
      }
    });
    setVenueCount(tDesc);
  };

  // This method is to get all the service category options added for the outlet
  const getServiceCategoryOptions = () => {
    const bo = [];
    venueList.bookingType && venueList.bookingType.forEach((vc) => {
      if (bo.findIndex((b) => b === vc.serviceCategory) === -1) {
        bo.push(vc.serviceCategory);
      }
    })
    let bookO = null;
    bo.forEach((b) => {
      bookO = (
        <>
          {bookO}
          <option
            key={b}
            value={b}
          >
            {b}
          </option>
        </>
      )
    })
    return bookO;
  };

  // This method is to validate if venue entry cannot be assigned same resources
  const handleDuplicateRow = (e, booking, i, handleChange, venueType) => {
    handleScheduleChange(e);
    setFromError(false);
    let cat, venue;
    let defaultVenue = {
      serviceCategory: '',
      venueType: '',
      from: null,
      to: null,
      serviceDescription: '',
      bookingType: ''
    }
    if (venueType === 'cat') {
      if (e.target.value === '0') {
        cat = '';
        venue = '';
        booking[i] = defaultVenue;
        const tempValues = JSON.parse(JSON.stringify(values));
        if (isNewPlan) {
          if (type === 'dateRange') {
            tempValues.schedules[index].dateRange[scheduleTypeIndex].venueDetail[i] = defaultVenue;
          } else if (type === 'singleDates') {
            tempValues.schedules[index].singleDates[scheduleTypeIndex].venueDetail[i] = defaultVenue;
          }
        } else {
          tempValues.schedules[index].venueDetail[i] = defaultVenue;
        }
        handleInitialValues(tempValues);
        return;
      } else {
        cat = e.target.value;
        venue = booking[i].venueType;
      }
    } else if (venueType === 'venue') {
      cat = booking[i].serviceCategory;
      venue = e.target.value;
    }
    const arr = booking.filter((ser) => ser.serviceCategory === cat && ser.venueType === venue);
    if (arr && arr.length) {
      arr.sort((a, b) => {
        return a.from - b.from;
      });
      const index = arr.findIndex((ind) => ind.from === booking[i].from);
      if (index !== -1) {
        setFromError(true);
        setFromMsg(`For Service Category "${cat}" and Venue Type "${venue}", Lanes ${booking[i].from} - ${booking[i].to} are already assigned`);
      }
    }
  };

  // This method id to get the resource count for specefic service, venue & description
  const handleFromTo = (name, value, items, j) => {
    setFieldValue(name, value);
    handleScheduleChange();
    if (value !== "0") {
      const des = value;
      const cat = items.serviceCategory;
      const venue = items.venueType;
      const temp = [];
      const ind = bookingDetail.findIndex((book) => (book.serviceCategory === cat && book.venueType === venue && book.serviceDescription === des));
      if (ind !== -1) {
        for (let i = bookingDetail[ind].from; i <= bookingDetail[ind].to; i++) {
          temp.push(i);
        };
        schedule.venueDetail[j].bookingType = bookingDetail[ind].bookingType;
        items.bookingType = bookingDetail[ind].bookingType;
        let bookType = resType ? resType : [];
        bookType[`${cat}-${venue}-${des}`] = bookingDetail[ind].bookingType;
        setResType(bookType);
      }
      let tDesc = venueCount ? venueCount : [];
      if (tDesc && tDesc.length) {
        // const index = tDesc.findIndex((data) => ())
        tDesc[`${cat}-${venue}-${des}`] = [...tDesc[`${cat}-${venue}-${des}`], temp];
      } else {
        tDesc[`${cat}-${venue}-${des}`] = temp;
      }
      setVenueCount(tDesc);
    }
  };

  //This method is to get options to select for booking type field
  const getBookingTypeOptions = (items) => {
    const bo = [];
    venueList.bookingType && venueList.bookingType.forEach((vc) => {
      if (vc.serviceCategory === items.serviceCategory && vc.venueType === items.venueType && vc.serviceDescription === items.serviceDescription) {
        if (bo.findIndex((b) => b === vc.bookingType) === -1) {
          bo.push(vc.bookingType);
        }
      }
    })
    let bookO = null;
    bo.forEach((b) => {
      bookO = (
        <>
          {bookO}
          <option
            key={b}
            value={b}
          >
            {b}
          </option>
        </>
      )
    })
    return bookO;
  };

  // This method is to validate if lanes are not duplicating
  const handleFromChange = (name, e, booking, i, handleChange, type) => {
    if (fromError === false || (fromError === true && errorCount === name)) {
      let error = false;
      const cat = booking[i].serviceCategory;
      const venue = booking[i].venueType;
      const arr = booking.filter((ser) => ser.serviceCategory === cat && ser.venueType === venue);
      if (arr && arr.length > 1) {
        // arr.sort((a, b) => {
        //   return a.from - b.from;
        // });
        const len = arr.length - 1;
        // handleChange(e);
        arr && arr.map((a, i) => {
          if (i < len && error === false) {
            if (a.from <= e.target.value && e.target.value <= a.to) {
              setFieldValue(name, parseInt(e.target.value));
              setFromError(true);
              setErrorCount(name);
              setFromMsg(`For Service Category "${cat}" and Venue Type "${venue}", Lanes are already assigned`);
              error = true;
            } else {
              setFieldValue(name, parseInt(e.target.value));
              setFromError(false);
              setErrorCount('');
            }
          }
        })
      } else {
        setFieldValue(name, parseInt(e.target.value));
        setFromError(false);
        setErrorCount('');
        handleScheduleChange();
      }
    }
  };

  // This method is to get lane count options
  const getFromToOptions = (items) => {
    const fromTo = [];
    venueList.bookingType && venueList.bookingType.forEach((vc) => {
      if (vc.serviceCategory === items.serviceCategory && vc.venueType === items.venueType
        && vc.serviceDescription === items.serviceDescription && vc.bookingType === items.bookingType) {
        for (let i = vc.from; i <= vc.to; i++) {
          if (fromTo.findIndex((b) => b === i) === -1) {
            fromTo.push(i);
          }
        };
      }
    })
    let bookO = null;
    fromTo.forEach((b) => {
      bookO = (
        <>
          {bookO}
          <option
            key={b}
            value={b}
          >
            {b}
          </option>
        </>
      )
    })
    return bookO;
  };

  // This method is to add new row for venue details
  const handleAssignBooking = (values, index) => {
    const temp = Utils.copy(assignBooking);
    temp.push(bookingJson);
    setAssignBooking(temp);

    // handle initial values
    const ini = Utils.copy(values);
    if (isNewPlan) {
      if (type === 'singleDates') {
        ini.schedules[index].singleDates[scheduleTypeIndex].venueDetail.push(bookingJson);
      } else {
        ini.schedules[index].dateRange[scheduleTypeIndex].venueDetail.push(bookingJson);
      }
    } else {
      ini.schedules[index].venueDetail.push(bookingJson);
    }
    handleInitialValues(ini);
  };

  // This method is to delete existing row for venue details
  const handleDeleteBooking = (j, values) => {
    if (assignBooking[j]) {
      const assignBookingCopy = Utils.copy(assignBooking); //delete venue detail not working
      assignBookingCopy.splice(j, 1);
      setAssignBooking([...assignBookingCopy]);
    }
    onDelete(values, 'booking', index, j, scheduleTypeIndex);
  };

  // This method is to check for validation on touch
  const customHandleBlur = (value, fieldName, index, items?: any) => {
    let error = null;

    switch (fieldName) {
      case 'serviceCategory':
      case 'venueType':
      case 'serviceDescription':
      case 'bookingType':
        if (!value || value === 0) {
          error = `${fieldName} is required`;
        }
        break;
      case 'from':
        // Ensure 'from' is less than or equal to 'to'
        if (value <= 0) {
          error = `${fieldName} must be a valid number`;
        } else if (items.to && value > items.to) {
          error = `'From' must be less than or equal to 'To'`;
        }
        break;
      case 'to':
        // Ensure 'to' is greater than or equal to 'from'
        if (value <= 0) {
          error = `${fieldName} must be a valid number`;
        } else if (items.from && value < items.from) {
          error = `'To' must be greater than or equal to 'From'`;
        }
        break;
      default:
        break;
    }

    // Update the error state based on the field name
    setVenueError((prevErrors) => {
      const newErrors = [...prevErrors];
      newErrors[index] = {
        ...newErrors[index],
        [fieldName]: error,
      };
      return newErrors;
    });
  };

  // This method is to update the change the in form and update redux to alert user
  const handleScheduleChange = (e?: any) => {
    if (e) {
      handleChange(e);
    }
    if (isEdit && values.newSchedule) {
      dispatch(setScheduleUpdate(handleScheduleRedux(scheduleUpdate, index)));
    }

  };

  return (
    <>
      <Typography
        color="textSecondary"
        sx={{
          my: 2
        }}
        variant="subtitle2"
      >
        Add Venue Detail
      </Typography>
      <div><Typography color="error">{fromError ? fromMsg : null}</Typography></div>
      {schedule.venueDetail && schedule.venueDetail.length && schedule.venueDetail.map((items, j) => (
        <>
          <Grid container spacing={1} item md={12} marginBottom={2}>
            <Grid item md={2}>
              <TextField
                fullWidth
                label="Service Category"
                name={getFieldName('serviceCategory', j)}
                onChange={(e) => handleDuplicateRow(e, schedule.venueDetail, j, handleChange, 'cat')}
                onBlur={() => customHandleBlur(items.serviceCategory, 'serviceCategory', j)}  // Validate on blur
                error={!!venueError?.[j]?.serviceCategory}  // Check for error
                helperText={venueError?.[j]?.serviceCategory || ""}
                select
                SelectProps={{ native: true }}
                value={items.serviceCategory ? items.serviceCategory : 0}
                variant="outlined"
              >
                <option key={0} value={0}>Select</option>
                {getServiceCategoryOptions()}
              </TextField>
            </Grid>

            <Grid item md={2}>
              <TextField
                fullWidth
                label="Venue Type"
                name={getFieldName('venueType', j)}
                onChange={(e) => handleDuplicateRow(e, schedule.venueDetail, j, handleChange, 'venue')}
                onBlur={() => customHandleBlur(items.venueType, 'venueType', j)}  // Validate on blur
                error={!!venueError?.[j]?.venueType}  // Check for error
                helperText={venueError?.[j]?.venueType || ""}
                select
                SelectProps={{ native: true }}
                value={items.venueType ? items.venueType : 0}
                variant="outlined"
              >
                <option key={0} value={0}>Select</option>
                {venueOptions && venueOptions[items.serviceCategory] && venueOptions[items.serviceCategory].map((status) => (
                  <option key={status.key} value={status.value}>{status.value}</option>
                ))}
              </TextField>
            </Grid>

            <Grid item md={2}>
              <TextField
                fullWidth
                label="Service Description"
                name={getFieldName('serviceDescription', j)}
                onChange={(e) => handleFromTo(getFieldName('serviceDescription', j), e.target.value, items, j)}
                onBlur={() => customHandleBlur(items.serviceDescription, 'serviceDescription', j)}  // Validate on blur
                error={!!venueError?.[j]?.serviceDescription}  // Check for error
                helperText={venueError?.[j]?.serviceDescription || ""}
                select
                SelectProps={{ native: true }}
                value={items.serviceDescription ? items.serviceDescription : 0}
                variant="outlined"
              >
                <option key={0} value={0}>Select</option>
                {serviceDescriptionOptions && serviceDescriptionOptions[`${items.serviceCategory}-${items.venueType}`] && serviceDescriptionOptions[`${items.serviceCategory}-${items.venueType}`].map((status) => (
                  <option key={status.value} value={status.value}>{status.value}</option>
                ))}
              </TextField>
            </Grid>

            <Grid item md={2}>
              <TextField
                fullWidth
                label="Booking Type"
                name={getFieldName('bookingType', j)}
                onChange={(e) => { setFieldValue(getFieldName('bookingType', j), e.target.value); handleScheduleChange(); }}
                onBlur={() => customHandleBlur(items.bookingType, 'bookingType', j)}  // Validate on blur
                error={!!venueError?.[j]?.bookingType}  // Check for error
                helperText={venueError?.[j]?.bookingType || ""}
                value={items.bookingType ? items.bookingType : 0}
                variant="outlined"
                select
                SelectProps={{ native: true }}
              >
                <option key={0} value={0}>Select</option>
                {getBookingTypeOptions(items)}
              </TextField>
            </Grid>

            <Grid item md={1}>
              <TextField
                fullWidth
                label="From"
                name={getFieldName('from', j)}
                onChange={(e) => handleFromChange(getFieldName('from', j), e, schedule.venueDetail, j, handleChange, 'from')}
                onBlur={() => customHandleBlur(items.from, 'from', j, items)}  // Validate on blur
                error={!!venueError?.[j]?.from}  // Check for error
                helperText={venueError?.[j]?.from || ""}
                type="number"
                value={items.from ? items.from : 0}
                variant="outlined"
                select
                SelectProps={{ native: true }}
              >
                <option key={0} value={0}>Select</option>
                {getFromToOptions(items)}
              </TextField>
            </Grid>

            <Grid item md={1}>
              <TextField
                fullWidth
                label="To"
                name={getFieldName('to', j)}
                onChange={(e) => handleFromChange(getFieldName('to', j), e, schedule.venueDetail, j, handleChange, 'to')}
                onBlur={() => customHandleBlur(items.to, 'to', j, items)}  // Validate on blur
                error={!!venueError?.[j]?.to}  // Check for error
                helperText={venueError?.[j]?.to || ""}
                type="number"
                value={items.to ? items.to : 0}
                variant="outlined"
                select
                SelectProps={{ native: true }}
              >
                <option key={0} value={0}>Select</option>
                {getFromToOptions(items)}
              </TextField>
            </Grid>


            {j !== 0 ? (
              <Grid item md={1}>
                <IconButton
                  onClick={() => handleDeleteBooking(j, values)}
                  color="secondary"
                >
                  <TrashIcon fontSize="medium" />
                </IconButton>
              </Grid>
            ) : null}

            <Grid item md>
              {j === 0 && (
                <Button
                  color="primary"
                  size="small"
                  startIcon={<PlusIcon />}
                  variant="contained"
                  type="button"
                  onClick={() => handleAssignBooking(values, index)}
                  sx={{ ml: 2, mt: 2 }}
                >
                  Add More
                </Button>
              )}
            </Grid>
          </Grid>
        </>
      ))}

    </>
  );
};

export default VenueDetailForm;