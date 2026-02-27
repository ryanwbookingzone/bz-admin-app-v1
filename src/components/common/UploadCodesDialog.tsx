import { Button, Dialog, DialogContent, DialogTitle, DialogActions, IconButton, Box, Grid, Typography, FormControl, FormControlLabel, Radio, RadioGroup } from '@material-ui/core';
import React, { FC, useState } from 'react';
import CloseIcon from '@material-ui/icons/Close';
import WarningRoundedIcon from '@material-ui/icons/WarningRounded';

interface ConfirmDialogProps {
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

const UploadCodesDialog: FC<ConfirmDialogProps> = (props: ConfirmDialogProps) => {
  const { open, title, children, handleClose, cancelText, okText, handleOk, color, icon } = props;


    const [value, setValue] = useState('');
    const [error, setError] = useState(false);
    const [helperText, setHelperText] = useState('');

    const handleRadioChange = (event) => {
        setValue(event.target.value);
        setHelperText(' ');
        setError(false);
    };
    const handleSubmit = (event) => {
        event.preventDefault();
    };

  return (
    <Dialog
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
            ) : null }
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
                    <FormControl sx={{ m: 3 }} error={error} variant="standard">
                        <RadioGroup
                            aria-labelledby="demo-error-radios"
                            name="upload"
                            value={value}
                            onChange={handleRadioChange}
                        >
                            <FormControlLabel value="Genreate" control={<Radio />} label="Genrate Codes" />
                            <FormControlLabel value="Upload" control={<Radio />} label="Upload Codes"
                            />
                        </RadioGroup>
                    </FormControl>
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
          <Button
            onClick={handleClose}
            color="primary"
            variant="outlined"
          >
            {cancelText}
          </Button>
          <Button
            onClick={handleOk}
            color={color}
            autoFocus
            variant="contained"
          >
            {okText}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default UploadCodesDialog;
