import { Grid, Typography, Button } from "@material-ui/core";
import { FC } from "react";

interface AddAddonProps {
  handleAddonPopover: any;
  edit: boolean;
};


const AddAddon: FC<AddAddonProps> = (props: AddAddonProps) => {
  const { handleAddonPopover, edit } = props;

  return (
    < Grid
      container
      md={12}
    >
      <Grid
        item
        md={12}
        sm={edit ? 8 : 9}
        sx={{ mt: '25px', px: 2 }}
      >
        <Typography
          color="textSecondary"
          variant="subtitle1"
          sx={{ fontWeight: 'bold' }}
        >
          {edit ? "Would you like to update addons?" : "Would you like to add on with this?"}
        </Typography>
      </Grid>
      <Grid
        item
        md={12}
        sm={edit ? 4 : 3}
        sx={{ my: 2, px: 2 }}
      >
        <Button
          style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
          variant="contained"
          color="primary"
          size="small"
          type="button"
          onClick={() => handleAddonPopover(true)}
        >
          {`${edit ? "Update" : "Add"} Add-on`}
        </Button>
      </Grid>
    </Grid >
  );
};

export default AddAddon;