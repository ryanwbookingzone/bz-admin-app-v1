import {
  Grid,
  Box,
  TextField,
  Typography,
  FormControlLabel,
  Checkbox,
} from "@material-ui/core";

interface GiftCardSettingsProps {
  values: any;
  handleChange: any;
}
const selectOptions = [
  {
    value: "true",
    label: "Active",
  },
  {
    label: "Inactive",
    value: "false",
  },
];
const GiftCardSetting = (props) => {
  const { values, handleChange } = props;
  // console.log('propvalues',values);
  return (
    <>
      {/* <Grid container>
        <Grid item>
          <Box sx={{ mt: 1 }}>
            <Typography color="textPrimary" variant="subtitle1">
              Select option
            </Typography>
          </Box>
        </Grid>
      </Grid> */}
      <Box>
        <Grid container spacing={1} sx={{ m: 1 }}>
          <Grid item md={2}>
            <FormControlLabel
              control={
                <Checkbox
                  onChange={handleChange}
                  name="pwaStatus"
                  color="primary"
                  checked={values.pwaStatus}
                  value={values.pwaStatus}
                // disabled
                />
              }
              label="Enable for PWA"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={
                <Checkbox
                  onChange={handleChange}
                  name="adminStatus"
                  color="primary"
                  checked={values.adminStatus}
                  value={values.adminStatus}
                // disabled
                />
              }
              label="Enable for Admin"
            />
          </Grid>
          <Grid item md={2}>
            <FormControlLabel
              control={
                <Checkbox
                  onChange={handleChange}
                  name="enableGiftCardPrice"
                  color="primary"
                  checked={values.enableGiftCardPrice}
                  value={values.enableGiftCardPrice}
                />
              }
              label="Enable Gifting Price"
            />
          </Grid>
        </Grid>
        <Grid item md={6} sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Status"
            onChange={handleChange}
            name="enable"
            value={values.enable}
            //   onBlur={handleBlur}
            //   helperText={touched.enable && errors.enable}
            //   error={Boolean(touched.enable && errors.enable)}
            select
            SelectProps={{ native: true }}
          >
            {selectOptions.map((status) => (
              <option key={status.label} value={status.value}>
                {status.label}
              </option>
            ))}
          </TextField>
        </Grid>
      </Box>

    </>
  );
};

export default GiftCardSetting;
