import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useParams, useLocation } from 'react-router-dom';
import type { Location } from 'history';
import {
  Box,
  Breadcrumbs,
  Button,
  Container,
  Grid,
  Link,
  Typography
} from '@material-ui/core';
import useAuth from 'src/hooks/useAuth';
import { Asf } from 'src/services';
import useSettings from '../../hooks/useSettings';
import ArrowLeftIcon from '../../icons/ArrowLeft';
import ChevronRightIcon from '../../icons/ChevronRight';
import gtm from '../../lib/gtm';
import { AccountingCategoryForm } from '../../components/dashboard/accounting';

interface LocationState {
  businessId: string;
  categoryDetail: any;
}

const AccountingCategoryEdit: FC = () => {
  const { settings } = useSettings();
  const location = useLocation() as Location<LocationState>;
  const [businessId, setBusinessId] = useState(location.state.businessId);
  const [category, setCategory] = useState<any>(location.state.categoryDetail);

  useEffect(() => {
    if (!businessId) {
      if (location.state && location.state.businessId) {
        setBusinessId(location.state.businessId);
        Asf.storage.sessionStore('businessId', location.state.businessId);
      } else {
        const data = Asf.storage.sessionRetrieve('businessId');
        setBusinessId(data);
      }
    }
    gtm.push({ event: 'page_view' });
  }, [location.state]);

  return (
    <>
      <Box
        sx={{
          backgroundColor: 'background.default',
          minHeight: '100%',
          py: 4
        }}
      >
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
                Update Accounting Category
              </Typography>
              <Breadcrumbs
                aria-label="breadcrumb"
                separator={<ChevronRightIcon fontSize="small" />}
                sx={{ mt: 1 }}
              >
                <Link
                  color="textPrimary"
                  component={RouterLink}
                  to="/app/accounting"
                  variant="subtitle2"
                >
                  Accounting
                </Link>
                <Typography
                  color="textSecondary"
                  variant="subtitle2"
                >
                  Edit Category
                </Typography>
              </Breadcrumbs>
            </Grid>
            <Grid item>
              <Box sx={{ m: -1 }}>
                <Button
                  color="primary"
                  component={RouterLink}
                  startIcon={<ArrowLeftIcon fontSize="small" />}
                  sx={{ mt: 1 }}
                  to="/app/accounting"
                  variant="outlined"
                >
                  Back
                </Button>
              </Box>
            </Grid>
          </Grid>
          <Box sx={{ mt: 3 }}>
            <AccountingCategoryForm
              businessId={businessId}
              category={category}
            />
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default AccountingCategoryEdit;

