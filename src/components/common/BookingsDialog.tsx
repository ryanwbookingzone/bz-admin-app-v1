import { Dialog, DialogContent, DialogTitle, IconButton, Box, Grid, Typography, DialogActions, Button, DialogContentText } from '@material-ui/core';
import React, { FC } from 'react';
import CloseIcon from '@material-ui/icons/Close';
import WarningRoundedIcon from '@material-ui/icons/WarningRounded';
import { LoadingButton } from '@material-ui/lab';

interface BookingsDialogProps {
  open: boolean;
  title?: string;
  handleClose: () => void;
  children: any;
  icon?: boolean;
  cancelText?: string;
  okText?: string;
  handleOk?: () => void;
  disableAction?: boolean;
  isSubmit?: boolean;
  fullscreen?: boolean;
}

const BookingsDialog: FC<BookingsDialogProps> = (props: BookingsDialogProps) => {
  const { open, title, children, handleClose, icon, cancelText, okText, handleOk, disableAction, isSubmit, fullscreen } = props;

  return (
    <Dialog
      fullScreen={fullscreen}
      open={open}
      onClose={handleClose}
      maxWidth="xl"
    >
      <Box
        padding={1}
        sx={{
          borderRadius: '5px'
        }}
      >
        <DialogTitle sx={{ pb: 0 }}>
          <Grid container spacing={1}>
            {icon ? (
              <Grid item md={1}>
                <WarningRoundedIcon
                  color="error"
                  sx={{
                    position: 'absolute',
                    top: 36,
                    left: 25
                  }}
                />
              </Grid>
            ) : null}
            <Grid item md={12}>
              <Typography
                color="textPrimary"
                variant="h6"
              >
                {title}
              </Typography>
            </Grid>
            <Grid item md={1}>
              <IconButton
                sx={{
                  position: 'absolute',
                  top: 10,
                  right: 10
                }}
                onClick={handleClose}
              >
                <CloseIcon />
              </IconButton>
            </Grid>
          </Grid>
        </DialogTitle>
        <DialogContent color="secondary" sx={{ paddingBottom: 0 }}>
          {children}
        </DialogContent>
        <DialogActions>
          <LoadingButton
            onClick={handleOk}
            color="primary"
            variant="contained"
            autoFocus
            disabled={disableAction}
            pending={isSubmit}
          >
            {okText}
          </LoadingButton>
          {cancelText &&
            <Button
              onClick={handleClose}
              color="primary"
              variant="outlined"
              disabled={disableAction}
            >
              {cancelText}
            </Button>
          }
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default BookingsDialog;
