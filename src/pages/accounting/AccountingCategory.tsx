import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Box,
  Breadcrumbs,
  Container,
  Grid,
  Typography,
  Button
} from '@material-ui/core';
import useSettings from '../../hooks/useSettings';
import useAuth from '../../hooks/useAuth';
import ChevronRightIcon from '../../icons/ChevronRight';
import AddIcon from '@material-ui/icons/Add';
import AccountingCategoryDetail from '../../components/dashboard/accounting/AccountingCategoryDetail';

const AccountingCategory: FC = () => {
  const { settings } = useSettings();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [businessId, setBusinessId] = useState('');

  useEffect(() => {
    setBusinessId(user.id);
  }, []);

  const handleCreateCategory = () => {
    navigate('/app/accounting/create', { state: { businessId } });
  };

  return (
    <>
      <Helmet>
        <title>Accounting Category</title>
      </Helmet>
      <Container className="bz-container">
        <Box
          sx={{
            backgroundColor: 'background.default',
            minHeight: '100%',
            py: 4
          }}
        >
          <Box>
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
                  Accounting Category
                </Typography>
                <Breadcrumbs
                  aria-label="breadcrumb"
                  separator={<ChevronRightIcon fontSize="small" />}
                  sx={{ mt: 1 }}
                >
                  <Typography
                    color="textSecondary"
                    variant="subtitle2"
                  >
                    Categories
                  </Typography>
                </Breadcrumbs>
              </Grid>
              <Grid item>
                {user.role === 'BIZ' || user.role === 'MGR' ? (
                  <Box sx={{ m: 1 }}>
                    <Button
                      color="primary"
                      onClick={handleCreateCategory}
                      startIcon={<AddIcon />}
                      variant="contained"
                    >
                      Create Category
                    </Button>
                  </Box>
                ) : null }
              </Grid>
            </Grid>
            {/* AccountingCategoryDetail component */}
            <AccountingCategoryDetail />
          </Box>
        </Box>
      </Container>
    </>
  );
};

export default AccountingCategory;
