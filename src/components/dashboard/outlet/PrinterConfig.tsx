import type { FC } from 'react';
import { Grid, TextField, Box, Typography, Tooltip, IconButton, FormControlLabel, Checkbox, Switch } from "@material-ui/core";
import InfoIcon from 'src/icons/InformationCircle';

interface PrinterConfigProps {
  values: any;
  handleChange: any;
}

const PrinterConfig: FC<PrinterConfigProps> = (props: PrinterConfigProps) => {
  const { values, handleChange } = props;

  return (
    <>
      <Grid container>
        <Grid item>
          <Box sx={{ mt: 3 }}>
            <Typography
              color="textSecondary"
              variant="subtitle1"
            >
              Printer Configurations
            </Typography>
          </Box>
        </Grid>
        <Grid item>
          <Tooltip title="Add printer settings to print invoice and open cash drawer">
            <IconButton
              // onClick
              sx={{ float: 'right', mt: 2 }}
            >
              <InfoIcon />
            </IconButton>
          </Tooltip>
        </Grid>
      </Grid>
      <Box>
        <Grid
          container
          md={12}
        >
          <Grid item md={6}>
            <FormControlLabel control={
              <Switch
                color="primary"
                name="printerConfig.isPrintReceipt"
                onChange={handleChange}
                checked={values.printerConfig.isPrintReceipt}
              // checked={item.enable}
              />}
              label="Print Receipt"
            />
          </Grid>
          {values.printerConfig && values.printerConfig.isPrintReceipt ?
          <Grid item md={6} sx={{ pl: 1 }}>
            <TextField
              fullWidth
              label="Printer URL"
              name="printerConfig.url"
              onChange={handleChange}
              defaultValue="1"
              // error={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index]) ? (Boolean(touched.schedules[index].maxGuestAllowed && errors.schedules[index].maxGuestAllowed)) : null}
              // helperText={(touched.schedules && errors.schedules && touched.schedules[index] && errors.schedules[index]) ? (touched.schedules[index].maxGuestAllowed && errors.schedules[index].maxGuestAllowed) : null}
              value={values.printerConfig.url}
              variant="outlined"
            />
          </Grid> :
          <Grid item md={6} sx={{ pl: 1 }}></Grid>}
          <Grid item md={6}>
            <FormControlLabel
              control={(
                <Switch
                  color="primary"
                  name="printerConfig.isCashDrawerControl"
                  onChange={handleChange}
                  checked={values.printerConfig.isCashDrawerControl}
                // checked={item.enable}
                />
              )}
              label="Cash Drawer Control"
            />
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default PrinterConfig;