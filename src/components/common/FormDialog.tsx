import { Button, Dialog, DialogContent, DialogTitle, Grid, Typography } from '@material-ui/core';
import React, { FC } from 'react';
import CloseIcon from '@material-ui/icons/Close';
import { IDialog } from '../dialog/dialog';
import { useSelector } from 'src/store';

export const FormDialog: FC<IDialog.IProps> = (props: IDialog.IProps) => {
  const { open, title, children, handleClose, color } = props;
  const { isMobile } = useSelector((state) => state.calendar);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      color={color}
      fullWidth={isMobile ? true : false}
      maxWidth={isMobile ? false : "sm"}
    >
      <DialogTitle sx={{ paddingBottom: 0 }}>
        <Grid
          container
        >
          <Grid
            item
            xs={10}
          >
            <Typography
              color="textPrimary"
              variant="h5"
            >
              {title}
            </Typography>
          </Grid>
          <Grid
            item
            xs={2}
          >
            <Button
              color="primary"
              startIcon={<CloseIcon fontSize="inherit" />}
              sx={{ float: 'right' }}
              size="medium"
              onClick={handleClose}
            />
          </Grid>
        </Grid>
      </DialogTitle>
      <DialogContent>{children}</DialogContent>
    </Dialog>

  );
};
