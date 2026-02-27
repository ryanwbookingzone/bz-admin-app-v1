import { Box, Container, Grid, Table, TableCell, TableHead, TableRow, TableBody, InputAdornment, TextField, Typography, IconButton, TablePagination, Button, Skeleton } from '@material-ui/core';
import React, { useState, useEffect, ChangeEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Spinner } from 'src/components/common';
import useAuth from 'src/hooks/useAuth';
import useSettings from 'src/hooks/useSettings';
import { Asf } from 'src/services';
// import gtm from 'src/lib/gtm';
import SearchIcon from '../../icons/Search';
import ArrowRightIcon from '../../icons/ArrowRight';

const applyPagination = (
  order: any[],
  page: number,
  limit: number
): any[] => order
  .slice(page * limit, page * limit + limit);

const VenueDetail = (props: any) => {
  const { values, currentTab } = props;
  const { settings } = useSettings();
  const params: any = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [limit, setLimit] = useState<number>(5);
  const [searchResults, setSearchResults] = useState([]);
  const [page, setPage] = useState<number>(0);
  const [filterText, setFilterText] = useState<string>('');
  const [venueList, setVenueList] = useState<any[]>([]);
  const [bookingType, setBookingType] = useState<any[]>([]);
  const [venueCategory, setVenueCategory] = useState<any[]>([]);
  const [serviceList, setServiceList] = useState<any[]>([]);
  let errorMsg = '';
  if (user.role === 'ADM') {
    errorMsg = 'No Venue Details Added.';
  } else {
    errorMsg = 'No Service Added. Please add a service first.';
  }

  const handleBookingsClick = () => {
    if (venueList) {
      navigate(`/app/outlets/${params.outletId}/venue/add-venue`, {
        state: {
          venueDetail: { venueList }
        }
      });
    } else {
      navigate(`/app/outlets/${params.outletId}/venue/add-venue`);
    }
  };
  console.log(setFilterText);

  const getVenueDetailList = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const res = await Asf.user.getOutletServiceList(params.outletId);
      setServiceList(res.services);
      const response = await Asf.user.getVenueDetailList(params.outletId);
      setVenueList(response.venueList);
      setBookingType(response.venueList.bookingType);
      setVenueCategory(response.venueList.venueCategory);
      setSearchResults(applyPagination(response.venueList.bookingType, page, limit));
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    console.log('params', params);
    console.log(values);
    getVenueDetailList();
    console.log('serviceList venue = ', serviceList);
  }, [limit, filterText, page]);

  const handleSearch = (value) => {
    console.log('value = ', value);
    console.log('booking type', bookingType);
    value = value.toLowerCase();
    const result = bookingType.filter((booking) => (booking.serviceCategory).toLowerCase().includes(value) || (booking.bookingType).toLowerCase().includes(value));
    setSearchResults(result);
    console.log('search results =', searchResults);
    // handleVenueDetailList();
    console.log(venueCategory);
  };

  const handlePageChange = (event: any, newPage: number): void => {
    setPage(newPage);
    setSearchResults(applyPagination(bookingType, newPage, limit));
  };

  const handleLimitChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setLimit(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <>
      <Helmet>
        <title>Venue Detail</title>
      </Helmet>
      {/* <Spinner show={isLoading} /> */}
      <Box sx={{ minWidth: 700 }}>
        <Container maxWidth={settings.compact ? 'xl' : false} sx={{ p: 2 }}>
          {isLoading ? <Skeleton variant="rectangular" width="100%" height={150} />
            :
            <>
              <Box>
                {serviceList?.length ? (
                  <Box
                    sx={{
                      alignItems: 'center',
                      display: 'flex',
                      flexWrap: 'wrap',
                      m: -1,
                      p: 2
                    }}
                  >
                    <Grid
                      container
                      md={12}
                      spacing={2}
                      sx={{
                        m: 1,
                      }}
                    >
                      <Grid
                        item
                        md={5}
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
                          placeholder="Search by Service Category or Venue Type"
                          sx={{ color: 'lightgrey' }}
                          variant="outlined"
                        />
                      </Grid>
                      <Grid
                        item
                        md={2}
                      >
                        {/* <TextField
                      fullWidth
                      label="Sort By"
                      // onChange={(e) => handleFilter(e.target.value)}
                      select
                      SelectProps={{ native: true }}
                      value={filterText}
                      variant="outlined"
                    >
                      <option
                        key={0}
                        value={0}
                      >
                        Select
                      </option>
                      {/* {filters.map((status) => (
                    <option
                      key={status.value}
                      value={status.value}
                    >
                      {status.label}
                    </option>
                  ))} */}
                        {/* </TextField> */}
                      </Grid>
                      {(user.role !== 'ADM') ? (
                        <Grid
                          sx={{ float: 'right' }}
                          item
                          md={5}
                        >
                          <Button
                            color="primary"
                            // startIcon={<PlusIcon fontSize="small" />}
                            sx={{ m: 1, float: 'right' }}
                            variant="contained"
                            onClick={() => handleBookingsClick()}
                          >
                            {venueList.length !== 0 ? 'Update Venue Detail' : 'Add Venue Detail'}
                          </Button>
                        </Grid>
                      ) : null}
                    </Grid>
                    <Table width="700">
                      <TableHead>
                        <TableRow>
                          <TableCell>
                            Service Category
                          </TableCell>
                          <TableCell>
                            Venue Type
                          </TableCell>
                          <TableCell>
                            Service Description
                          </TableCell>
                          <TableCell>
                            Booking Type
                          </TableCell>
                          <TableCell>
                            Action
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      {bookingType && serviceList.length && searchResults && searchResults.map((item) => {
                        const e = 'working';
                        console.log(e);
                        return (
                          <TableBody>
                            <TableRow hover>
                              <TableCell
                                variant="head"
                              >
                                {item.serviceCategory}
                              </TableCell>
                              <TableCell>
                                {`${item.venueType} ${item.from} to ${item.to}`}
                              </TableCell>
                              <TableCell>
                                {item.serviceDescription}
                              </TableCell>
                              <TableCell>
                                {item.bookingType}
                              </TableCell>
                              <TableCell>
                                {(user.role !== 'ADM') ? (
                                  <IconButton
                                    onClick={() => handleBookingsClick()}
                                  >
                                    <ArrowRightIcon fontSize="small" />
                                  </IconButton>
                                ) : null}
                              </TableCell>
                            </TableRow>
                          </TableBody>
                        );
                      })}
                    </Table>
                  </Box>
                ) :
                  <Typography variant="h6" color="textSecondary" sx={{ m: 2 }}>{errorMsg}</Typography>}
                {/* {(user.role === 'ADM' && serviceList?.length) ? (  
              <Typography variant="h6" color="textSecondary" sx={{ m: 2 }}>No Venue Details Added.</Typography>
            ) : null} */}
              </Box>
            </>}
        </Container>
      </Box>
      {serviceList?.length ? (
        <TablePagination
          component="div"
          count={bookingType?.length}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleLimitChange}
          page={page}
          rowsPerPage={limit}
          rowsPerPageOptions={[5, 10, 25]}
        />
      ) : null}
    </>
  );
};

export default VenueDetail;
