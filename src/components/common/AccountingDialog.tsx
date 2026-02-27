import { Button, Dialog, DialogContent, DialogTitle, DialogActions, IconButton, Box, Grid, Typography } from '@material-ui/core';
import React, { FC } from 'react';
import CloseIcon from '@material-ui/icons/Close';
import WarningRoundedIcon from '@material-ui/icons/WarningRounded';
import { LoadingButton } from '@material-ui/lab';

interface ConfirmDialogProps {
  open: boolean;
  title?: string;
  handleClose?: any;
  children: any;
  icon?: boolean;
  fullscreen?: boolean;
}

const AccountingDialog: FC<ConfirmDialogProps> = (props: ConfirmDialogProps) => {
  const { open, title, children, handleClose, icon, fullscreen } = props;

  return (
    <Dialog
      fullScreen={fullscreen}
      open={open}
      onClose={handleClose}
      maxWidth="md"
    >
      <Box
        padding={2}
        sx={{
          minWidth: 400
        }}
      >
        <DialogTitle sx={{ pb: 0 }}>
          <Grid
            container
            spacing={2}
          >
            {icon ? (
              <Grid
                item
                md={1}
              >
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
            <Grid
              item
              md={icon ? 10 : 12}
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
              md={1}
            >
              <IconButton
                sx={{
                  position: 'absolute',
                  top: 20,
                  right: 20
                }}
                onClick={handleClose}
              >
                <CloseIcon />
              </IconButton>
            </Grid>
          </Grid>
        </DialogTitle>
        <DialogContent
          color="secondary"
          sx={{ paddingBottom: 0 }}
        >
          <Grid
            container
            spacing={2}
          >
            <Grid
              item
              md={12}
            >
              <Typography
                color="textSecondary"
                variant="subtitle1"
              >
                {children}
              </Typography>
            </Grid>
          </Grid>
        </DialogContent>
      </Box>
    </Dialog>
  );
};

export default AccountingDialog;
