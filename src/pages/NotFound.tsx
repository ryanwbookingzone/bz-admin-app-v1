import type { FC } from 'react';
import { useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Box, Button, Container, Typography, Alert, AlertTitle } from '@material-ui/core';
import useMediaQuery from '@material-ui/core/useMediaQuery';
import { useTheme } from '@material-ui/core/styles';
import gtm from '../lib/gtm';

interface NotFoundProps {
  error?: {
    message: string;
  }
}

const NotFound = (props: NotFoundProps) => {
  console.log('NotFound', props);
  const theme = useTheme();
  const mobileDevice = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  return (
    <>
      <Helmet>
        <title>Error: Something went wrong </title>
      </Helmet>
      <Box
        sx={{
          alignItems: 'center',
          backgroundColor: 'background.paper',
          display: 'flex',
          minHeight: '100%',
          px: 2,
          py: '40px'
        }}
      >
        <Container maxWidth="md">
          <Alert variant="outlined" severity="error" action={
            <Button
              color="primary"
              variant="outlined"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          }>
            <AlertTitle>Something went wrong</AlertTitle>
            {props.error && props.error.message}
          </Alert>
        </Container>
      </Box>
    </>
  );
};

export default NotFound;
