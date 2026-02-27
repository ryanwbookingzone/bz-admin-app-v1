import React, { memo } from "react";
import { Grid, TextField, Typography } from "@material-ui/core";
import { useSelector } from "src/store";
import CustomerContactForm from "./CustomerContactForm";

interface FilterProps {
  outletId: string | number;
  outlets: Array<{
    id: string | number;
    name: string;
    [key: string]: any;  // For any additional outlet properties
  }>;
  handleOutletChange: (value: string | number) => void;
}

const Filter = memo((props: FilterProps) => {
  const { outletId, outlets, handleOutletChange } = props;
  const { isMobile } = useSelector((state) => state.calendar);

  return (
    <Grid container spacing={2} md={12} sx={{ ml: 2 }}>
      {/* Outlet Selection */}
      <Grid container spacing={2} md={3} sx={{ mb: isMobile ? 2 : 0 }}>
        <Grid item md={12} xs={12} sm={12}>
          <TextField
            fullWidth
            label="View By Outlet"
            onChange={(e) => handleOutletChange(e.target.value)}
            select
            SelectProps={{ native: true }}
            value={outletId}
            variant="outlined"
          >
            <option key={0} value={0}>Choose an Outlet</option>
            {outlets?.map((out) => (
              <option key={out.id} value={out.id}>{out.name}</option>
            ))}
          </TextField>
        </Grid>
      </Grid>
      <Grid container spacing={2} md={1} sx={{ mb: isMobile ? 2 : 0 }}></Grid>
      {/* Outlet Selection */}

      {/* Customer Values */}
      <CustomerContactForm />
      {/* Customer Values */}
    </Grid>
  );
});

export default Filter;
