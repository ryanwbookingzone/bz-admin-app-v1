import { FC, useState } from 'react';
import PropTypes from 'prop-types';
import Iframe from 'react-iframe';
import {
  Box,
  Button,
  Typography,
  Grid,
  Avatar,
  Divider
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import ConfirmDialogNew from 'src/components/common/ConfirmDialogNew';
import DropDownNew from 'src/components/common/DropDownNew';
import { useNavigate } from 'react-router';
import useAuth from 'src/hooks/useAuth';
import PencilAltIcon from '../../../icons/PencilAlt';
import UploadDialog from 'src/components/common/UploadDialog';
import UploadContent from './UploadContent';
import { FormDialog } from 'src/components/common/FormDialog';
import { Asf } from 'src/services';

interface OutletContactDetailsProps {
  country?: string;
  address?: string;
  name?: string;
  email?: string;
  status?: boolean | string;
  phone?: string;
  detail?: any;
  path?: string;
  onChange?: any;
  getOutletDetail?: any;
}

const OutletContactDetails: FC<OutletContactDetailsProps> = (props: any) => {
  const { detail, onChange, getOutletDetail } = props;
  const { address, country, imageUrl, videoUrl, name, email, status, phone, region } = detail;
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [openDialog, setOpenDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isStatus, setIsStatus] = useState(true);
  const [openUploadDialog, setOpenUploadDialog] = useState<boolean>(false);
  const [tnc, setTnc] = useState<any>();
  const [refundPolicy, setRefundPolicy] = useState<any>();
  const [privacyPolicy, setPrivacyPolicy] = useState<any>();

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

  const handleClose = () => {
    setOpenUploadDialog(false);
    getOutletDetail(detail.businessId);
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
    const navigatePath = `/app/outlets/${detail.id}/edit`;
    navigate(navigatePath, {
      state: {
        outletDetail: detail
      }
    });
  };

  return (
    <>
      <FormDialog
        open={openUploadDialog}
        title="Upload Documents"
        type='confirm'
        handleClose={() => setOpenUploadDialog(false)}
      >
        <UploadContent outletId={detail.id} detail={detail} handleClose={handleClose} />
      </FormDialog>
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
          <Grid>{t('confirmDialog.outlet.active')}</Grid>)
          : (<Grid>Are you sure? You want to Deactivate this Outlet!</Grid>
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
            {/* <Box
              boxShadow={2}
              sx={{ width: '140px', height: '140px' }}
              borderRadius={1}
            >
              <Avatar
                variant="rounded"
                sx={{ width: '140px', height: '140px' }}
              >
                <img
                  src={imageUrl}
                  alt="outlet"
                  style={{ width: '140px', height: '140px', objectFit: 'cover' }}
                />
              </Avatar>
            </Box> */}
            {videoUrl ? (
              <Box
                boxShadow={2}
                sx={{ width: '170px', height: '170px' }}
              >
                <Iframe
                  url={videoUrl}
                  width="170px"
                  height="170px"
                />
              </Box>
            ) : (
              <Box
                boxShadow={2}
                sx={{ width: '170px', height: '170px' }}
                borderRadius={1}
              >
                <Avatar
                  variant="rounded"
                  sx={{ width: '170px', height: '170px' }}
                >
                  <img
                    alt="Outlet"
                    src={imageUrl}
                    style={{ width: '170px', height: '170px', objectFit: 'cover' }}
                  />
                </Avatar>
              </Box>
            )}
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
            {name}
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
            {address.fullAddress}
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
            {region}
          </Typography>
        </Grid>
        <Grid
          item
          container
          md={4}
          sx={{ float: 'right' }}
        >
          <Grid item md={12}
            sx={{
              textAlign: 'right',
              height: '1px'
            }}
          >
            <DropDownNew
              status={status}
              sx={{ float: 'right' }}
              value={(detail.status === 'true' || detail.status === true) ? 0 : 1}
              defaultValue={detail.status}
              onChange={(newStatus) => statusChange(newStatus)}
              color={(detail.status === 'true' || detail.status === true) ? 'primary' : 'secondary'}
            />
            <Button
              color="primary"
              sx={{ float: 'right', ml: 2}}
              startIcon={<PencilAltIcon fontSize="small" />}
              variant="contained"
              onClick={handleEditClick}
            >
              Edit
            </Button>
          </Grid>
          <Grid item md={12} sx={{ float: 'right' }}>
            <Button color="primary" variant="outlined" sx={{ width: '215px', float: 'right' }} onClick={() => setOpenUploadDialog(true)}>
              Upload Outlet Policy
            </Button>
          </Grid>
        </Grid>
      </Grid>
    </>
  );
};

OutletContactDetails.propTypes = {
  name: PropTypes.string,
  country: PropTypes.string,
  email: PropTypes.string,
  status: PropTypes.bool || PropTypes.string,
  phone: PropTypes.string,
  detail: PropTypes.any
};

export default OutletContactDetails;
