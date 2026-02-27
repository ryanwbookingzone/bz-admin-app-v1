import { Grid, FormControlLabel, Checkbox, TextField, Typography, Box, Button, IconButton } from '@material-ui/core';
import React, { useState, useEffect, FC } from 'react';
import PlusIcon from '../../../../icons/Plus';
import { gameCardItemsJson } from 'src/utils/InitialValues';
import TrashIcon from '../../../../icons/Trash';
import { gameCardTimeFrame, gameCardValueType } from 'src/utils/SelectOptions';
import { v4 as uuidv4 } from 'uuid';

interface GameCardFormProps {
  schedule: any;
  index: any;
  formProps: any
}

const GameCardForm: FC<GameCardFormProps> = (props: GameCardFormProps) => {
  const { schedule, index, formProps } = props;
  const { values, handleInitailValues, handleChange, handleBlur, touched, errors } = formProps;
  const [gcItems, setGcItems] = useState<any>([]);
  const { gameCardItems } = schedule;

  useEffect(() => {
    setGcItems(gameCardItems);
  });

  const handleAdd = () => {
    const tempGC = JSON.parse(JSON.stringify(gcItems));
    let uuid = uuidv4();
    let uniqueId = `bz-${uuid}`;
    tempGC.push({ ...gameCardItemsJson, id: uniqueId });
    setGcItems(tempGC);
    const iniValues = JSON.parse(JSON.stringify(values));
    iniValues.schedules[index].gameCardItems.push({ ...gameCardItemsJson,  id: uniqueId });
    handleInitailValues(iniValues);
  };

  const handleDelete = (itemIndex: number) => {
    const tempGC = JSON.parse(JSON.stringify(gcItems));
    tempGC.splice(itemIndex, 1);
    setGcItems(tempGC);
    const iniValues = JSON.parse(JSON.stringify(values));
    iniValues.schedules[index].gameCardItems.splice(itemIndex, 1);
    handleInitailValues(iniValues);
  };

  return (
    <>
      <Box>
        <Grid
          item
          container
          md={12}
          spacing={1}
        >
          <Grid
            item
            md={2}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Game Card Items
            </Typography>
          </Grid>
          <Grid
            item
            md={2}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              {`Price ($)`}
            </Typography>
          </Grid>
          <Grid
            item
            md={2}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Type
            </Typography>
          </Grid>
          <Grid
            item
            md={1}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Value
            </Typography>
          </Grid>
          <Grid
            item
            md={1}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              Sale Tax %
            </Typography>
          </Grid>
          <Grid
            item
            md={1}
          >
            <Typography
              color="textSecondary"
              sx={{
                my: 2
              }}
              variant="subtitle2"
            >
              TimeFrame
            </Typography>
          </Grid>
        </Grid>
        {gameCardItems && gameCardItems.map((items, j) => (
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid
              item
              md={2}
            >
              <TextField
                fullWidth
                label="Item"
                name={`schedules.${index}.gameCardItems.${j}.name`}
                onChange={handleChange}
                onBlur={handleBlur}
                error={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (Boolean(touched.schedules[index].gameCardItems[j].name && errors.schedules[index].gameCardItems[j].name)) : null}
                helperText={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (touched.schedules[index].gameCardItems[j].name && errors.schedules[index].gameCardItems[j].name) : null}
                value={items.name}
                variant="outlined"
              />
            </Grid>
            <Grid
              item
              md={2}
            >
              <TextField
                fullWidth
                label="Amount"
                name={`schedules.${index}.gameCardItems.${j}.price`}
                onChange={handleChange}
                onBlur={handleBlur}
                error={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (Boolean(touched.schedules[index].gameCardItems[j].price && errors.schedules[index].gameCardItems[j].price)) : null}
                helperText={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (touched.schedules[index].gameCardItems[j].price && errors.schedules[index].gameCardItems[j].price) : null}
                type="number"
                value={items.price}
                variant="outlined"
              />
            </Grid>
            <Grid
              item
              md={2}
            >
              <TextField
                fullWidth
                label="Select"
                name={`schedules.${index}.gameCardItems.${j}.valueType`}
                onChange={handleChange}
                onBlur={handleBlur}
                error={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (Boolean(touched.schedules[index].gameCardItems[j].valueType && errors.schedules[index].gameCardItems[j].valueType)) : null}
                helperText={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (touched.schedules[index].gameCardItems[j].valueType && errors.schedules[index].gameCardItems[j].valueType) : null}
                value={items.valueType || ' '}
                variant="outlined"
                select
                SelectProps={{ native: true }}
              >
                <option
                  key={0}
                  value={0}
                >
                  Select
                </option>
                {gameCardValueType.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                  >
                    {status.label}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid
              item
              md={1}
            >
              <TextField
                fullWidth
                label=""
                name={`schedules.${index}.gameCardItems.${j}.value`}
                onChange={handleChange}
                onBlur={handleBlur}
                error={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (Boolean(touched.schedules[index].gameCardItems[j].value && errors.schedules[index].gameCardItems[j].value)) : null}
                helperText={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (touched.schedules[index].gameCardItems[j].value && errors.schedules[index].gameCardItems[j].value) : null}
                type="number"
                value={items.value}
                variant="outlined"
                InputProps={{
                  inputProps: {
                    min: 0
                  }
                }}
              />
            </Grid>
            <Grid
              item
              md={1}
            >
              <TextField
                fullWidth
                label="Amount"
                name={`schedules.${index}.gameCardItems.${j}.tax`}
                onChange={handleChange}
                onBlur={handleBlur}
                error={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (Boolean(touched.schedules[index].gameCardItems[j].tax && errors.schedules[index].gameCardItems[j].tax)) : null}
                helperText={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (touched.schedules[index].gameCardItems[j].tax && errors.schedules[index].gameCardItems[j].tax) : null}
                type="number"
                value={items.tax}
                variant="outlined"
                InputProps={{
                  inputProps: {
                    min: 0, step: 'any'
                  }
                }}
              />
            </Grid>
            <Grid
              item
              md={2}
            >
              <TextField
                fullWidth
                label="Select"
                name={`schedules.${index}.gameCardItems.${j}.timeFrame`}
                onChange={handleChange}
                onBlur={handleBlur}
                error={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (Boolean(touched.schedules[index].gameCardItems[j].timeFrame && errors.schedules[index].gameCardItems[j].timeFrame)) : null}
                helperText={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index] && touched.schedules[index].gameCardItems && errors.schedules[index].gameCardItems && touched.schedules[index].gameCardItems[j] && errors.schedules[index].gameCardItems[j]) ? (touched.schedules[index].gameCardItems[j].timeFrame && errors.schedules[index].gameCardItems[j].timeFrame) : null}
                value={items.timeFrame || ' '}
                variant="outlined"
                select
                SelectProps={{ native: true }}
              >
                <option
                  key={0}
                  value={0}
                >
                  Select
                </option>
                {gameCardTimeFrame.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                  >
                    {status.label}
                  </option>
                ))}
              </TextField>
            </Grid>
            {j === 0 ? (
              <Grid
                item
                md
                style={{
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <Button
                  color="primary"
                  size="small"
                  startIcon={<PlusIcon />}
                  variant="contained"
                  type="button"
                  onClick={() => handleAdd()}
                // sx={{
                //   mt: 2,
                //   ml: 2
                // }}
                >
                  Add More
                </Button>
              </Grid>
            ) : null}
            {j !== 0 ? (
              <Grid
                item
                md
              >
                <IconButton
                  onClick={() => handleDelete(j)}
                  color="secondary"
                  sx={{
                    mt: 2,
                    py: 0
                  }}
                >
                  <TrashIcon fontSize="medium" />
                </IconButton>
              </Grid>
            ) : null}
          </Grid>
        ))}
      </Box>
    </>
  )

};

export default GameCardForm;