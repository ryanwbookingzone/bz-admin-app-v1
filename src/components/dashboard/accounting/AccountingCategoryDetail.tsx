import React, { useState, useEffect } from 'react';
import { Box, Switch, FormControlLabel, Container, Skeleton, Typography } from '@material-ui/core';
import useSettings from 'src/hooks/useSettings';
import { Asf } from 'src/services';
import useAuth from 'src/hooks/useAuth';
import { useSnackbar } from 'notistack';
import AccountingCategoryList from './AccountingCategoryList';

const AccountingCategoryDetail: React.FC = () => {
  const { settings } = useSettings();
  const { user } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [businessId, setBusinessId] = useState<string>('');
  const [enableRestriction, setEnableRestriction] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Get values from localStorage
  // const isRestriction = localStorage.getItem('enableRestrictions') === 'true';
  const business = localStorage.getItem('businessInfo');
  const businessInfo = business ? JSON.parse(business) : null;


  useEffect(() => {
    setBusinessId(user.id);
    if (businessInfo && businessInfo.businessId === user.id && businessInfo.enableAccountingRestriction) {
      setEnableRestriction(businessInfo.enableAccountingRestriction);
    } else {
      getBusinessDetail();
    }
  }, [user.id]);

  const handleRestrictionStatus = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const newStatus = event.target.checked;
    setIsLoading(true);
    try {
      const values = {
        id: user.id,
        enableAccountingRestriction: newStatus
      };
      await Asf.user.updateBusiness(values, businessId, values.id);
      setEnableRestriction(newStatus);
      // Store in localStorage
      // localStorage.setItem('enableRestrictions', newStatus.toString());
      localStorage.setItem('businessInfo', JSON.stringify({ businessId: businessId, enableAccountingRestriction: newStatus }));
      enqueueSnackbar("Accounting Restriction Status Updated Successfully", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'success'
      });
    } catch (error) {
      console.error('Error updating business:', error);
      enqueueSnackbar("Error Updating Accounting Restriction Status", {
        anchorOrigin: {
          horizontal: 'right',
          vertical: 'top'
        },
        variant: 'error'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getBusinessDetail = async () => {
    setIsLoading(true);
    try {
      const userType = user.role === 'ADM' ? 'USR' : user.role;
      // const response = await Asf.user.getUserDetail(user.id, userType);
      const response = await Asf.user.getBusinessDetail(user.id);
      if (response && response.status && response.status === 200) {
        // const restriction = response.userInfo.enableAccountingRestriction !== undefined ? response.userInfo.enableAccountingRestriction : false;
        const restriction = response.businessInfo.enableAccountingRestriction !== undefined ? response.businessInfo.enableAccountingRestriction : false;
        // Store in localStorage
        // localStorage.setItem('enableRestrictions', restriction.toString());
        localStorage.setItem('businessInfo', JSON.stringify({ businessId: user.id, enableAccountingRestriction: restriction }));
        setEnableRestriction(restriction);
      }
    } catch (error) {
      console.log("error in fetching business details", error);
    }
    setIsLoading(false);
  };

  return (
    <Box
      sx={{
        backgroundColor: 'background.default',
        minHeight: '100%',
        py: 4,
      }}
    >
      <Container
        maxWidth={settings.compact ? 'xl' : false}
        sx={{ boxShadow: 2, borderRadius: '8px', p: 3, backgroundColor: 'white' }}
      >
        {isLoading ? (
          <Skeleton variant="rectangular" width="100%" height={200} />
        ) : (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              <Box sx={{ flex: '0 0 80%', mr: 2 }}>
                <Typography
                  variant="subtitle1"
                  color="textSecondary"
                  sx={{ mb: 2, fontStyle: 'italic', backgroundColor: '#f9f9f9', padding: '10px', borderRadius: '4px' }}
                >
                  If the accounting restriction is enabled at the business level, all outlets will only be able to use the categories listed below for accounting purposes.<br />
                  Please ensure that these categories meet your business needs before enabling this restriction.
                </Typography>
              </Box>

              <Box sx={{ marginLeft: 'auto' }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={enableRestriction}
                      onChange={handleRestrictionStatus}
                      color="primary"
                    />
                  }
                  label="Enable Restriction"
                />
              </Box>
            </Box>

            {businessId && <AccountingCategoryList businessId={businessId} />}
          </>
        )}
      </Container>
    </Box>
  );
};

export default AccountingCategoryDetail;
