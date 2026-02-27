import { Button, Dialog, DialogContent, DialogTitle, DialogActions, IconButton, Box, Grid, Typography } from '@material-ui/core';
import React, { FC } from 'react';
import CloseIcon from '@material-ui/icons/Close';
import WarningRoundedIcon from '@material-ui/icons/WarningRounded';
import { LoadingButton } from '@material-ui/lab';

interface ConfirmDialogProps {
  cancelText?: string;
  okText?: string;
  open: boolean;
  title?: string;
  handleClose?: any;
  handleOk?: () => void;
  children: any;
  color?: any;
  icon?: boolean;
  disableOkText?: boolean;
  isLoading?: boolean;
  option?: boolean;
  handleOptionalButton?: () => void;
  optionalText?: string;
  isCancelIcon?: boolean;
  handleIcon?: () => void;
  disableOptionButton?: boolean;
  disableCancelButton?: boolean;
  fullscreen?: boolean;
}

const ConfirmDialogNew: FC<ConfirmDialogProps> = (props: ConfirmDialogProps) => {
  const { open, title, children, handleClose, cancelText, okText, handleOk, color, icon, disableOkText, isLoading, option, handleOptionalButton, optionalText, isCancelIcon, handleIcon, disableOptionButton, disableCancelButton, fullscreen } = props;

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
                onClick={isCancelIcon ? handleIcon : handleClose}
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
      <Box
        paddingRight={3}
        paddingBottom={2}
      >
        <DialogActions sx={{ paddingBottom: 0 }}>
          {cancelText ? <Button
            onClick={handleClose}
            color="primary"
            variant="outlined"
            disabled={disableCancelButton}
          >
            {cancelText}
          </Button> : null}
          {option ?
            <Button
              onClick={handleOptionalButton}
              color="primary"
              variant="outlined"
              disabled={disableOptionButton}
            >
              {optionalText ? optionalText : "skip payment for now"}
            </Button>
            : null}
          <LoadingButton
            onClick={handleOk}
            color={color}
            autoFocus
            variant="contained"
            disabled={disableOkText}
            pending={isLoading}
          >
            {okText}
          </LoadingButton>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default ConfirmDialogNew;
