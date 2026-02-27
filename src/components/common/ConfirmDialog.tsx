import { Button, Dialog, DialogContent, DialogTitle, DialogActions, IconButton, Grid, Typography } from '@material-ui/core';
import React, { FC } from 'react';
import CloseIcon from '@material-ui/icons/Close';

interface ConfirmDialogProps {
  cancelText: string;
  okText: string;
  open: boolean;
  title?: string;
  handleClose: () => void;
  handleOk: () => void;
  children: any;
}

const ConfirmDialog: FC<ConfirmDialogProps> = (props: ConfirmDialogProps) => {
  const { open, title, children, handleClose, cancelText, okText, handleOk } = props;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xl"
    >
      <DialogTitle>
        <Grid
          container
          spacing={2}
        >
          <Grid
            item
            md={11}
          >
            <Typography
              color="textPrimary"
              variant="h6"
            >
              {title}
            </Typography>
          </Grid>
          <Grid
            item
            md={1}
          >
            <IconButton
              sx={{
                position: 'absolute',
                top: 8,
                right: 8
              }}
              onClick={handleClose}
            >
              <CloseIcon />
            </IconButton>
          </Grid>
        </Grid>
        {/* {title} */}
        {/* <IconButton
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            ml: 2
          }}
          onClick={handleClose}
        >
          <CloseIcon />
        </IconButton> */}
      </DialogTitle>
      <DialogContent>{children}</DialogContent>
      <DialogActions>
        <Button
          onClick={handleClose}
          color="primary"
        >
          {cancelText}
        </Button>
        <Button
          onClick={handleOk}
          color="primary"
          autoFocus
        >
          {okText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
