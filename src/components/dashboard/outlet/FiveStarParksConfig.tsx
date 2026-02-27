import type { FC } from 'react';
import { Grid, TextField, Box, Typography, Tooltip, IconButton, FormControlLabel, Checkbox, Switch } from "@material-ui/core";
import InfoIcon from 'src/icons/InformationCircle';

interface FiveStarParksConfigProps {
  values: any;
  handleChange: any;
}

const FiveStarParksConfig: FC<FiveStarParksConfigProps> = (props: FiveStarParksConfigProps) => {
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
              Five Star Parks Configurations
            </Typography>
          </Box>
        </Grid>
      </Grid>
      <Box>
        <Grid
          container
          md={12}
          spacing={2}
        >
          <Grid item md={4}>
            <TextField
              fullWidth
              autoComplete="off"
              label="Site Code"
              name="fivestar_siteCode"
              onChange={handleChange}
              value={values.fivestar_siteCode}
              variant="outlined"
            />
          </Grid>
          <Grid item md={4}>
            <TextField
              fullWidth
              autoComplete="off"
              label="Sales Person Email"
              name="fivestar_salespersonEmail"
              onChange={handleChange}
              value={values.fivestar_salespersonEmail}
              variant="outlined"
            />
          </Grid>
        </Grid>
      </Box>
    </>
  );
};

export default FiveStarParksConfig;