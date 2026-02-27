import React, { FC } from 'react';
import { Dialog, DialogContent, DialogTitle, CircularProgress, Typography } from '@material-ui/core';

interface LoadingDialogProps {
  open: boolean;
  status: 'fetch' | 'create' | 'update' | 'save' | 'delete' | '';
}

const LoadingDialog: FC<LoadingDialogProps> = ({ open, status }) => {
  const getStatusMessage = () => {
    switch (status) {
      case 'fetch':
        return 'Fetching schedule data, please wait...';
      case 'create':
        return 'Creating new data, please wait...';
      case 'update':
        return 'Updating schedule data, please wait...';
      default:
        return 'Loading...';
    }
  };

  return (
    <Dialog open={open} maxWidth="sm" fullWidth>
      <DialogContent style={{ textAlign: 'center' }}>
        <CircularProgress />
        <Typography variant="body1" style={{ marginTop: 20 }}>
          {getStatusMessage()}
        </Typography>
      </DialogContent>
    </Dialog>
  );
};

export default LoadingDialog;
