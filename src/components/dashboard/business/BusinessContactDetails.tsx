import React, { FC, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Typography,
  Grid,
  Avatar,
  FormControlLabel,
  Switch
} from '@material-ui/core';
// import { Link as RouterLink } from 'react-router-dom';
import ConfirmDialogNew from 'src/components/common/ConfirmDialogNew';
import DropDownNew from 'src/components/common/DropDownNew';
import { useNavigate } from 'react-router';
import PencilAltIcon from '../../../icons/PencilAlt';
import { Asf } from 'src/services';
import { useSnackbar } from "notistack";

interface BusinessContactDetailsProps {
  detail?: any;
  onChange?: any;
}

const BusinessContactDetails: FC<BusinessContactDetailsProps> = (props: BusinessContactDetailsProps) => {
  const { detail, onChange } = props;
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { imageUrl, firstName, lastName, email, status, phone, address } = detail;
  const [openDialog, setOpenDialog] = useState(false);
  const [isStatus, setIsStatus] = useState(true);
  const [isSyncCrm, setSyncCrm] = useState(true);

  useEffect(() => {
    if (detail && detail.crmSync) {
      setSyncCrm(detail.crmSync);
    } else {
      setSyncCrm(false);
    }
  }, [detail]);

  const handleStatusClick = (newStatus: any) => {
    onChange(newStatus);
  };

  const handleConfirm = () => {
    setOpenDialog(false);
    handleStatusClick(isStatus);
  };
  const handleCancel = () => {
    setOpenDialog(false);
  };

  const statusChange = (newstatus) => {
    setOpenDialog(true);
    if (newstatus === true || newstatus === 'true') {
      // newstatus = true;
      setIsStatus(true);
    } else if (newstatus === false || newstatus === 'false') {
      // newstatus = false;
      setIsStatus(false);
    } else console.log('error');
  };

  const handleEditClick = () => {
    console.log(detail);
    navigate(`/app/businesses/new/${detail.id}`, {
      state: {
        businessDetail: detail,
        businessId: detail.id
      }
    });
  };

  const handleCrmSync = async (value) => {
    // let value = e.currentTarget.checked;
    try {
      const myHeaders = new Headers();
      myHeaders.append('Content-Type', 'application/json');
      let request = {
          crmSync: value
      };
        
      const bodyS = JSON.stringify(request);
      let response;
      if (process.env.REACT_APP_API_DEV_URL.includes('test')) {
        throw new Error("Feature Not Supported for Test Businesses!");
      } else {
        response = await Asf.user.createCrmToken(request, detail.id);
      }
      if (response && response.status && response.status === 200) {
        setSyncCrm(value);
        enqueueSnackbar(response && response.message, {
          anchorOrigin: {
            horizontal: "right",
            vertical: "top",
          },
          variant: "success",
        });
      }
    } catch (error) {
      enqueueSnackbar(error && error.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
  };

  return (
    <>
      <ConfirmDialogNew
        cancelText="Cancel"
        color={
          isStatus
            ? 'success'
            : 'error'
        }
        okText={isStatus ? 'Active' : 'Inactive'}
        open={openDialog}
        title="Status Change"
        handleClose={handleCancel}
        handleOk={handleConfirm}
        icon
      >
        {isStatus ? (
          <Grid>Are you sure? You want to Activate this Business!</Grid>)
          : (<Grid>Are you sure? You want to Deactivate this Business!</Grid>
          )}
      </ConfirmDialogNew>
      <Grid
        container
      >
        <Grid
          item
          md={2}
        >
          <Box
            sx={{
              p: 0
            }}
          >
            <Box
              boxShadow={2}
              sx={{
                width: '140px',
                height: '140px',
                backgroundColor: 'background.default',
              }}
              borderRadius={1}
            >
              <Avatar
                variant="rounded"
                sx={{ width: '140px', height: '140px' }}
              >
                <img
                  src={imageUrl}
                  alt="business"
                  style={{ width: '140px', height: '140px' }}
                />
              </Avatar>
            </Box>
          </Box>
        </Grid>
        <Grid
          item
          sx={{ float: 'left' }}
          md={6}
        >
          <Typography
            color="textprimary"
            sx={{ mt: 2 }}
            fontWeight="fontWeightBold"
            variant="h6"
          >
            {`${firstName} ${lastName && lastName}`}
          </Typography>
          <Typography
            color="textSecondary"
            sx={{ mt: 1 }}
            variant="body1"
          >
            {email}
          </Typography>
          <Typography
            color="textSecondary"
            sx={{ mt: 1 }}
            variant="body1"
          >
            {phone}
          </Typography>
          <Typography
            color="textSecondary"
            sx={{ mt: 1 }}
            variant="body1"
          >
            {address.country}
          </Typography>
        </Grid>
        <Grid
          item
          md={4}
        >
          <Box
            sx={{
              alignItems: 'flex-end',
              display: 'flex',
              flexDirection: 'row',
              float: 'right',
              p: 1
            }}
          >
            <Button
              color="primary"
              startIcon={<PencilAltIcon fontSize="small" />}
              variant="contained"
              onClick={handleEditClick}
            >
              Edit
            </Button>
            <Box
              sx={{
                ml: 2
              }}
            >
              <DropDownNew
                status={status}
                value={(detail.status === 'true' || detail.status === true) ? 0 : 1}
                defaultValue={detail.status}
                onChange={(newStatus) => statusChange(newStatus)}
                color={(detail.status === 'true' || detail.status === true) ? 'primary' : 'secondary'}
              />
            </Box>
            <Box
              sx={{
                ml: 2
              }}
            >
              <DropDownNew
                status={isSyncCrm}
                value={isSyncCrm ? 0 : 1}
                defaultValue={isSyncCrm}
                onChange={(event) => handleCrmSync(event)}
                color={isSyncCrm ? 'primary' : 'secondary'}
                isCRM={true}
              />
            </Box>
          </Box>
        </Grid>
        {/* <Grid item md={2}>
          <FormControlLabel control={
            <Switch
              color="primary"
              name="syncCrm"
              onChange={(event) => handleCrmSync(event)}
              checked={isSyncCrm}
            // checked={item.enable}
            />}
            label="Sync with CRM"
          />
        </Grid> */}
      </Grid>
    </>
  );
};

export default BusinessContactDetails;
