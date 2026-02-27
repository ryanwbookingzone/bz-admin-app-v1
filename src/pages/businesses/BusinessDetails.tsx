import { useCallback, useState, useEffect } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { decodeFileBase64, encodeFileBase64 } from 'src/services/EncodingDecoding';
import useAuth from 'src/hooks/useAuth';
import {
  Box,
  Breadcrumbs,
  Container,
  Grid,
  Link,
  Typography,
  Button,
  Card,
  Divider,
  Skeleton
} from '@material-ui/core';
import { Spinner } from 'src/components/common';
import useIsMountedRef from '../../hooks/useIsMountedRef';
import ChevronRightIcon from '../../icons/ChevronRight';
import PlusIcon from '../../icons/Plus';
import gtm from '../../lib/gtm';
import type { Business } from '../../types/business';
import useSettings from '../../hooks/useSettings';
import { Asf } from '../../services';
import ArrowLeftIcon from '../../icons/ArrowLeft'
import { BusinessContactDetails } from '../../components/dashboard/business';
import { OutletListTable } from '../../components/dashboard/outlet';
import type { User } from 'src/types/user';

const BusinessDetails: FC = () => {
  const isMountedRef = useIsMountedRef();
  const params: any = useParams();
  const { settings } = useSettings();
  const { updateUser } = useAuth();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<Business | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    gtm.push({ event: 'page_view' });
    console.log(params);
  }, []);


  const isValidToken = (accessToken: string): boolean => {
    if (!accessToken) {
      return false;
    }

    return true;
  };

  const setSession = (accessToken: string | null, user: any | null): void => {
    if (accessToken) {
      Asf.storage.store('accessToken', accessToken);
      Asf.storage.store('adminId', user.userId)
    } else {
      Asf.storage.remove('accessToken');
    }
  };

  const getBusinessDetail = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getBusinessDetail(params.businessId);
      console.log('getBusiness', response);
      if (isMountedRef.current) {
        setBusiness(response.businessInfo);
        const accessToken = Asf.storage.retrieve('accessToken');
        const encodedData = Asf.storage.retrieve('user');
        let user = decodeFileBase64(encodedData);
        user.userId = user.id;
        user.userRole = user.role;
        user.id = response.businessInfo.id;
        user.role = "BIZ";
        user.name = response.businessInfo.businessName;
        console.log('api', user);
        // Here you should extract the complete user profile to make it
        // available in your entire app.
        // The auth state only provides basic information.
        if (accessToken && isValidToken(accessToken) && user) {
          setSession(accessToken, user);
          updateUser(user);
        } else {
          console.log('access code not valid');
        }
      };
    } catch (error) {
    console.log('Error', error);
    // setToast({ ...ToastJson.error, message: error.message });
  }
  setIsLoading(false);
}, [isMountedRef]);

const UpdateBusinessStatus = async (newStatus: any) => {
  setIsLoading(true);
  if (business.status !== newStatus) {
    const statusObj = {
      status: newStatus
    };
    try {
      await Asf.user.changeBusinessStatus(statusObj, business.id);
      // console.log('update business', response);
      setIsLoading(false);
    } catch (error) {
      console.log('Error', error);
      // setToast({ ...ToastJson.error, message: error.message });
      setIsLoading(false);
    }
    getBusinessDetail();
    setIsLoading(false);
  }
};

const handleCancelClick = () => {
  navigate('/app/businesses');
};

// const updateBusinessStatus = (data: any, value: any) => {
//   console.log('BusinessUpdate', data, value);
//   const newValue = {
//     status: data,
//     businessId: value.id
//   };
//   UpdateBusinessDetail(newValue);
// };

useEffect(() => {
  getBusinessDetail();
}, [getBusinessDetail]);

if (!business) {
  return null;
}

return (
  <>
    <Helmet>
      <title>Business Details</title>
    </Helmet>
    <Box
      sx={{
        backgroundColor: 'background.default',
        minHeight: '100%',
        py: 4
      }}
    >
      {/* <Spinner show={isLoading} /> */}
      <Container maxWidth={settings.compact ? 'xl' : false}>
        <Grid
          container
          justifyContent="space-between"
          spacing={3}
        >
          <Grid item>
            <Typography
              color="textPrimary"
              variant="h5"
            >
              {`${business.firstName} ${business.lastName}`}
            </Typography>
            <Breadcrumbs
              aria-label="breadcrumb"
              separator={<ChevronRightIcon fontSize="small" />}
              sx={{ mt: 1 }}
            >
              <Link
                color="textPrimary"
                component={RouterLink}
                to="/app/businesses"
                variant="subtitle2"
              >
                Businesses
              </Link>
              <Typography
                color="textSecondary"
                variant="subtitle2"
              >
                Business Detail
              </Typography>
            </Breadcrumbs>
          </Grid>
          <Grid item>
            <Box sx={{ m: -1 }}>
              <Button
                color="primary"
                // component={RouterLink}
                startIcon={<ArrowLeftIcon fontSize="small" />}
                sx={{ mt: 1 }}
                // to={`/app/outlets/${outletId}/service`}
                variant="outlined"
                onClick={handleCancelClick}
              >
                Back
              </Button>
            </Box>
          </Grid>
        </Grid>
        <Box sx={{ mt: 3 }}>
          <Card>
            {isLoading ? <Skeleton variant="rectangular" width='100%' height={100} />
              :
              <Box
                sx={{
                  m: 2
                }}
              >
                <BusinessContactDetails
                  detail={business}
                  onChange={(newStatus) => UpdateBusinessStatus(newStatus)}
                />
              </Box>
            }
            <Divider />
            <Box sx={{ p: 2 }}>
              <Button
                color="primary"
                component={RouterLink}
                startIcon={<PlusIcon fontSize="small" />}
                sx={{ float: 'right' }}
                to={`/app/businesses/${business.id}/outlet`}
                variant="contained"
              >
                Add New Outlet
              </Button>
            </Box>
            {isLoading ? <Skeleton variant="rectangular" width='100%' height={300} />
              :
              <Box sx={{ mt: 2, p: 2 }}>
                <OutletListTable businessId={params.businessId} />
              </Box>
            }
          </Card>
        </Box>
      </Container>
    </Box>
  </>
);
};

export default BusinessDetails;
