import { useState, useEffect } from 'react';
import type { FC, KeyboardEvent } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Box,
  Breadcrumbs,
  Button,
  Container,
  Grid,
  Typography,
  InputAdornment,
  TextField,
  CircularProgress
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import useSettings from '../../hooks/useSettings';
import ChevronRightIcon from '../../icons/ChevronRight';
import PlusIcon from '../../icons/Plus';
import SearchIcon from '../../icons/Search';
import gtm from '../../lib/gtm';
import type { Business } from '../../types/business';
import { BusinessListTable } from '../../components/dashboard/business';
import { Asf } from '../../services';

const Businesses: FC = () => {
  const { settings } = useSettings();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [value, setValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { t } = useTranslation();
  // const len = businesses.length;

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  const search = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.searchBusiness(value);
      businesses.splice(0, 1, response.businessInfo);
      setBusinesses(businesses);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const handleClick = (): void => {
    setBusinesses([]);
    search();
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.code === 'Enter') {
      setBusinesses([]);
      search();
    }
  };

  return (
    <>
      <Helmet>
        <title>Businesses list</title>
      </Helmet>
      <Box
        sx={{
          backgroundColor: 'background.default',
          minHeight: '100%',
          py: 4
        }}
      >
        <Container maxWidth={settings.compact ? 'xl' : false}>
          {
            isLoading
              ? (
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center'
                  }}
                >
                  <CircularProgress />
                </Box>
              )
              : null
          }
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
                {t('business.title')}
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
                  {t('business.breadcrum')}
                </Typography>
              </Breadcrumbs>
            </Grid>
            <Grid item>
              <Box sx={{ m: -1 }}>
                <Button
                  color="primary"
                  component={RouterLink}
                  startIcon={<PlusIcon fontSize="small" />}
                  sx={{ m: 1 }}
                  to="/app/businesses/new"
                  variant="contained"
                >
                  {`${t('add')} New Business`}
                </Button>
              </Box>
            </Grid>
          </Grid>
          <Box
            sx={{
              alignItems: 'center',
              display: 'flex',
              py: 2
            }}
          >
            <TextField
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                )
              }}
              onChange={(event): void => setValue(event.target.value)}
              onKeyUp={handleKeyUp}
              placeholder="Search..."
              value={value}
            />
            <Button
              color="primary"
              onClick={handleClick}
              size="large"
              sx={{ ml: 2 }}
              variant="contained"
            >
              {t('button.search')}
            </Button>
          </Box>
          <Box sx={{ mt: 3 }}>
            <BusinessListTable products={businesses} />
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default Businesses;
