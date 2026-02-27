import { Box, Button, Card, CardContent, Container, Grid, InputAdornment, Skeleton, Switch, TextField, Typography } from '@material-ui/core';
import React, { FC, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Spinner } from 'src/components/common';
import ConfirmDialogNew from 'src/components/common/ConfirmDialogNew';
import useSettings from 'src/hooks/useSettings';
import { Asf } from 'src/services';
import SearchIcon from '../../icons/Search';
import bowlingImg from './serviceImg/bowling.jpg';
import foodZoneImg from './serviceImg/foodzone.jpg';
import golfImg from './serviceImg/golf.jpg';
import minigolfImg from './serviceImg/minigolf.jpg';
import movieImg from './serviceImg/movie.jpg';
import partyEventsImg from './serviceImg/partnevents.jpg';
import trampolineImg from './serviceImg/trampoline.jpg';
import entertainmentImg from './serviceImg/entertainment.jpg';

const serviceImg = [
  { name: 'Bowling', img: bowlingImg },
  { name: 'Food Zone', img: foodZoneImg },
  { name: 'Golf', img: golfImg },
  { name: 'Mini Golf', img: minigolfImg },
  { name: 'Movies', img: movieImg },
  { name: 'Party & Events', img: partyEventsImg },
  { name: 'Trampoline Park', img: trampolineImg },
  { name: 'Entertainment', img: entertainmentImg }
];

const Services: FC = () => {
  const [searchResults, setSearchResults] = React.useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { settings } = useSettings();
  const [servicesList, setServicesList] = useState<any[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [isStatus, setIsStatus] = useState(true);
  const [serviceData, setServiceData] = useState({});
  const { t } = useTranslation();

  const handleSearch = (value) => {
    value = value.toLowerCase();
    const result = servicesList.filter((service) => (service.name).toLowerCase().includes(value));
    setSearchResults(result);
  };

  const getImage = (value) => {
    const result = serviceImg.filter((service) => (service.name).includes(value));
    return (
      <img
        src={result[0].img}
        alt="Services"
        style={{ height: '180px', width: '360px' }}
      />
    );
  };
  const getServiceList = async () => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getServiceList();
      console.log(response);
      setSearchResults(response.services);
      setServicesList(response.services);
      // setLoading(false);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const handleStatusChange = async (newStatus, sk) => {
    // setIsLoading(true);
    console.log('newStatus', newStatus);
    const service = searchResults.find((item: any) => item.sk === sk);
    console.log(service.active);
    if (service.active !== newStatus) {
      const statusObj = {
        active: newStatus
      };
      console.log(statusObj);
      try {
        await Asf.user.changeServiceStatus(statusObj, service.sk);
        const result = searchResults.map((serviceItem) => {
          if (serviceItem.sk === sk) {
            serviceItem.active = newStatus;
          }
          return serviceItem;
        });
        setSearchResults(result);
        setIsLoading(false);
      } catch (error) {
        console.log('Error', error);
        setIsLoading(false);
      }
      // setEdit(false);
    }
  };

  const handleConfirm = () => {
    setOpenDialog(false);
    handleStatusChange(isStatus, serviceData);
  };
  const handleCancel = () => {
    setOpenDialog(false);
  };

  const statusChange = (status, data) => {
    setOpenDialog(true);
    if (status === true || status === 'true') {
      status = false;
      setIsStatus(false);
      setServiceData(data);
    } else if (status === 'false' || status === false) {
      status = true;
      setIsStatus(true);
      setServiceData(data);
    } else console.log('error');
  };

  useEffect(() => {
    getServiceList();
  }, []);

  return (
    <>
      {/* <Spinner show={isLoading} /> */}
      <ConfirmDialogNew
        cancelText="Cancel"
        color={
          isStatus
            ? 'success'
            : 'error'
        }
        okText={isStatus ? 'Active' : 'Inactive'}
        open={openDialog}
        title={isStatus ? 'Active Service' : 'Inactive Service'}
        handleClose={handleCancel}
        handleOk={handleConfirm}
        icon
      >
        {isStatus ? (
          <Grid>Are you sure? It will enable all the associated outlets of bowling service!</Grid>)
          : (<Grid>Are you sure? It will disable all the associated outlets of bowling service!</Grid>
          )}
      </ConfirmDialogNew>
      <Helmet>
        <title>Services</title>
      </Helmet>
      <Box
        sx={{
          backgroundColor: 'background.default',
          minHeight: '100%',
          py: 4
        }}
      >
        <Container maxWidth={settings.compact ? 'xl' : false}>
          <Grid item>
            <Typography
              color="textPrimary"
              variant="h5"
            >
              {t('service.title')}
            </Typography>
          </Grid>
          <Grid
            item
            md={6}
          >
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
                onChange={(event): void => handleSearch(event.target.value)}
                placeholder={t('service.search')}
              // value={value}
              />
              <Button
                color="primary"
                onClick={handleSearch}
                size="large"
                sx={{ ml: 2 }}
                variant="contained"
              >
                Search
              </Button>
            </Box>
          </Grid>
          {isLoading ? <Skeleton variant="rectangular" width='100%' height={300} />
            :
            <Grid
              container
              spacing={2}
            >
              {searchResults.map((service) => (
                <Grid
                  item
                  md={3}
                  p={2}
                >
                  <Card>
                    <CardContent sx={{ p: '0px' }}>
                      <Box
                        sx={{ display: 'flex' }}
                      >
                        {getImage(service.name)}
                        {/* <img
                        src={bowlingImg}
                        alt="Services"
                        style={{ height: '180px', width: '360px' }}
                      /> */}
                      </Box>
                    </CardContent>
                    <CardContent>
                      <Grid
                        md={12}
                        sx={{
                          alignItems: 'center',
                          display: 'flex',
                          pb: 2
                        }}
                      >
                        <Grid md={10}>
                          <Typography
                            color="textPrimary"
                            sx={{ pl: 1 }}
                            variant="h6"
                          >
                            {service.name}
                          </Typography>
                        </Grid>
                        <Grid md={2}>
                          <Switch
                            checked={service.active}
                            color="primary"
                            edge="start"
                            // name="isVerified"
                            onChange={(event) => statusChange(event.target.value, service.sk)}
                            value={service.active}
                          />
                        </Grid>
                      </Grid>
                      <Grid item>
                        <Typography
                          color={
                            service.active
                              ? 'success.main'
                              : 'error.main'
                          }
                          sx={{ pl: 1 }}
                          variant="body2"
                        >
                          {service.active ? 'Active' : 'Inactive'}
                        </Typography>
                      </Grid>

                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          }
        </Container>
      </Box>
    </>
  );
};

export default Services;
