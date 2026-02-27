import { Button, Dialog, DialogContent, DialogTitle, DialogActions, IconButton, Box, Grid, Typography } from '@material-ui/core';
import React, { FC } from 'react';
import CloseIcon from '@material-ui/icons/Close';
import WarningRoundedIcon from '@material-ui/icons/WarningRounded';

interface UploadDialogProps {
  cancelText?: string;
  okText?: string;
  open: boolean;
  title?: string;
  handleClose?: () => void;
  handleOk?: () => void;
  children: any;
  color?: any;
  icon?: boolean;
}

const UploadDialog: FC<UploadDialogProps> = (props: UploadDialogProps) => {
  const { open, title, children, handleClose, cancelText, okText, handleOk, color, icon } = props;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
    >
      <Box
        padding={2}
        sx={{
          minWidth: 500,
          borderRadius: '5px'
        }}
      >
        <DialogTitle sx={{ pb: 0 }}>
          <Grid container spacing={2}>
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
          <Grid container spacing={1} md={12} sx={{ ml: 1 }}>
            <Typography
              color="textSecondary"
              variant="body2"
            >
              {children}
            </Typography>
          </Grid>
        </DialogContent>
      </Box>
      <Box
        paddingRight={5}
        paddingBottom={2}
      >
        <DialogActions sx={{ paddingBottom: 0 }}>
          <Button
            onClick={handleClose}
            color="primary"
            variant="text"
            size="small"
          >
            {cancelText}
          </Button>
          <Button
            onClick={handleOk}
            color={color}
            autoFocus
            variant="contained"
            size="small"
          >
            {okText}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default React.memo(UploadDialog);
