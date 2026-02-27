import { Box, Button, FormHelperText, Grid, IconButton, TextField } from '@material-ui/core';
import { DesktopDatePicker } from '@material-ui/lab';
import React, { useEffect, useState } from 'react';
import PlusIcon from '../../../icons/Plus';
import TrashIcon from '../../../icons/Trash';
import { Utils } from 'src/services/Utils';
import { useSelector } from 'src/store';

const sandboxId = "bz-763830be-2e26-47d2-8925-6f51742595e2";

const SingleDateDialogContent = (props: any) => {
  const { values, schedule, handleDateChange, index, handleChange, singleError, handleInitialValues, setScheduleSingleDates, scheduleSingleDates, detail } = props;
  const { outletRegion } = useSelector((state) => state.serviceItem);
  // const [scheduleSingleDates, setScheduleSingleDates] = useState([]);

  useEffect(() => {
    if (schedule && schedule.singleDates && schedule.singleDates.length) {
      setScheduleSingleDates(schedule.singleDates);
    }
  }, [schedule])

  const isDateEnabled = (date) => {
    const daysEnabled = schedule.days.map(day => day.value); // e.g., ["MON", "TUE"]
    // Convert the day of the week to a 3-letter abbreviation
    const dayOfWeek = date.toLocaleString('en-US', { weekday: 'short' }).toUpperCase();
    return daysEnabled.includes(dayOfWeek);
  };

  const handleAdd = () => {
    // const ini = Utils.copy(values);
    // schedule.singleDates.push({
    //   dates: [{ date: new Date(), name: "" }]
    // });
    // ini.schedules[index] = schedule;
    // handleInitialValues(ini);
    const abc = Utils.copy(scheduleSingleDates);
    abc.push({
      dates: [{ date: new Date(), name: "" }]
    });
    setScheduleSingleDates(abc);
  };

  const handleDelete = (i: number) => {
    // const ini = Utils.copy(values);
    // schedule.singleDates.splice(i, 1);
    // ini.schedules[index] = schedule;
    // handleInitialValues(ini);
    const abc = Utils.copy(scheduleSingleDates);
    abc.splice(i, 1);
    setScheduleSingleDates(abc);
  };

  const handleSingleNameChange = (name, value) => {
    const abc = name.split('.');
    const efg = Utils.copy(scheduleSingleDates);
    efg[abc[3]].dates[abc[5]].name = value;
    setScheduleSingleDates(efg);
  }

  return (
    <Box width="700px">
      <FormHelperText error sx={{ fontSize: "18px" }}>{singleError}</FormHelperText>
      <Grid
        item
        container
        md={12}
        spacing={1}
        sx={{ my: 2 }}
      >
        {scheduleSingleDates.map((sd: any, ind: number) => (
          <>
            {sd.dates.map((date: any, i) => <><Grid
              item
              md={4}
            >
              <DesktopDatePicker
                // disabled={schedule.isSingleDates}
                disablePast
                minDate={schedule.startDate}
                maxDate={schedule.endDate}
                shouldDisableDate={(date) => !isDateEnabled(date)}
                label="Single Date"
                onChange={(newDate) => handleDateChange(`schedules.${index}.singleDates.${ind}.dates.${i}.date`, newDate, true, true)}
                renderInput={(inputProps) => (
                  <TextField
                    fullWidth
                    {...inputProps}
                    variant="outlined"
                    helperText=""
                    error={false}
                    name={`schedules.${index}.singleDates.${ind}.dates.${i}.date`}
                  />
                )}
                value={date.date}
              />
            </Grid>
              <Grid item md={6}>
                <TextField
                  fullWidth
                  autoComplete="off"
                  label="Title (Optional)"
                  name={`schedules.${index}.singleDates.${ind}.dates.${i}.name`}
                  value={date.name}
                  variant="outlined"
                  onChange={(e) => handleSingleNameChange(e.target.name, e.target.value)}
                />
              </Grid>
              <>
                {ind !== 0 ? (
                  <Grid
                    item
                  >
                    <IconButton
                      onClick={() => handleDelete(ind)}
                      color="secondary"
                      sx={{
                        mt: 2,
                        py: 0
                      }}
                    >
                      <TrashIcon fontSize="medium" />
                    </IconButton>
                  </Grid>
                )
                  : null}
                <Grid
                  item
                >
                  {ind === 0 ? (
                    <Button
                      color="primary"
                      size="small"
                      startIcon={<PlusIcon />}
                      variant="contained"
                      type="button"
                      onClick={handleAdd}
                      sx={{
                        mt: 2
                      }}
                    >
                      Add More
                    </Button>
                  )
                    : null}
                </Grid>
              </>
            </>)}
          </>
        ))}
      </Grid>
    </Box>
  );
};

export default SingleDateDialogContent;