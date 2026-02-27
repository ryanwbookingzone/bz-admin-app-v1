import { Box, Container, Grid, Table, TableCell, TableHead, TableRow, TableBody, InputAdornment, TextField, Typography, IconButton, TablePagination, Button, Skeleton, Avatar } from '@material-ui/core';
import React, { useState, useEffect, ChangeEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import useAuth from 'src/hooks/useAuth';
import useSettings from 'src/hooks/useSettings';
import { Asf } from 'src/services';
// import gtm from 'src/lib/gtm';

const tableHeader = [
  { key: 'Image', value: 'imageUrl' },
  { key: 'Item', value: 'itemName' },
  { key: 'Tag', value: 'tag' },
  { key: 'Price', value: 'price' },
  { key: 'Tax $', value: 'taxFlat' },
  { key: 'Tax %', value: 'taxPer' },
  { key: 'Time Frame', value: 'timeFrame' },
  { key: 'Quantity in Stock', value: 'stock' },
  { key: 'Quantity Available', value: 'available' },
  { key: 'Description', value: 'description' }
]

const applyPagination = (
  order: any[],
  page: number,
  limit: number
): any[] => order
  .slice(page * limit, page * limit + limit);


const AddonList = (props: any) => {
  const { outletId, businessId } = props;
  const { settings } = useSettings();
  const params: any = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [addonList, setAddonList] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [limit, setLimit] = useState<number>(5);
  const [searchResults, setSearchResults] = useState([]);
  const [page, setPage] = useState<number>(0);

  const handleAddonItems = () => {
    if (addonList && addonList.length) {
      navigate(`/app/outlets/${params.outletId}/addon/edit`, {
        state: {
          addonList,
          businessId
        }
      });
    } else {
      navigate(`/app/outlets/${params.outletId}/addon/add`, {
        state: {
          addonList,
          businessId
        }
      });
    }
  };

  const getAddonList = async (): Promise<void> => {
    setIsLoading(true);
    try {
      // make api call
      const res = await Asf.user.getAddonItemList(params.outletId);
      setAddonList(res.addonList);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };


  useEffect(() => {
    // useEffect
  }, [limit, page]);

  useEffect(() => {
    console.log('params = ', params);
    // make api call to fetch addon items
    getAddonList();
  }, []);

  const handlePageChange = (event: any, newPage: number): void => {
    setPage(newPage);
    setSearchResults(applyPagination(addonList, newPage, limit));
  };

  const handleLimitChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setLimit(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getImage = (product) => {
    return (
      <Box
        sx={{
          alignItems: 'center',
          backgroundColor: 'white',
          display: 'flex',
          height: 100,
          justifyContent: 'center',
          overflow: 'hidden',
          width: 100,
          '& img': {
            height: 'auto',
            width: '100%'
          }
        }}
        boxShadow={2}
        borderRadius={1}
      >
        <Avatar
          variant="rounded"
          sx={{ width: '100px', height: '100px', backgroundColor: 'white' }}
        >
          <img
            src={product.imageUrl}
            alt="Product"
          />
        </Avatar>
      </Box>
    )
  }

  return (
    <>
      <Helmet>
        <title>Addons</title>
      </Helmet>
      {/* <Spinner show={isLoading} /> */}
      <Box sx={{ minWidth: 700 }}>
        <Container maxWidth={settings.compact ? 'xl' : false} sx={{ p: 2 }}>
          {isLoading ? <Skeleton variant="rectangular" width="100%" height={150} />
            :
            <>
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
                // sx={{
                //   m: 1,
                // }}
                >
                  {(user.role !== 'ADM') ? (
                    <Grid
                      sx={{ float: 'right' }}
                      item
                      md={12}
                    >
                      <Button
                        color="primary"
                        // startIcon={<PlusIcon fontSize="small" />}
                        sx={{ float: 'right' }}
                        variant="contained"
                        onClick={() => handleAddonItems()}
                      >
                        {addonList && addonList.length ? 'Update Items' : 'Add Items'}
                      </Button>
                    </Grid>
                  ) : null}
                </Grid>
                {addonList?.length ? (
                  <Table width="700">
                    <TableHead>
                      <TableRow>
                        {tableHeader.map((item) => (
                          <TableCell>
                            {item.key}
                          </TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    {addonList.map((item) => {
                      const e = 'working';
                      console.log(e);
                      return (
                        <TableBody>
                          <TableRow hover>
                            <TableCell
                              variant="head"
                            >
                              {getImage(item)}
                            </TableCell>
                            <TableCell>
                              {item.itemName}
                            </TableCell>
                            <TableCell>
                              {item.tags && item.tags.map((tag, i) => `${tag.tagName}${item.tags.length > 1 ? item.tags.length === (i - 1) ? '' : ', ' : ''}`)}
                            </TableCell>
                            <TableCell>
                              {item.basePrice}
                            </TableCell>
                            <TableCell>
                              {item.taxFlat ? `$ ${item.taxFlat}` : 'NA'}
                            </TableCell>
                            <TableCell>
                              {item.taxPer ? `${item.taxPer}%` : 'NA'}
                            </TableCell>
                            <TableCell>
                              {item.timeFrame}
                            </TableCell>
                            <TableCell>
                              {item.stock}
                            </TableCell>
                            <TableCell>
                              {item.available ? item.available : 0}
                            </TableCell>
                            <TableCell>
                              {item.description ? item.description : 'NA'}
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      );
                    })}
                  </Table>
                ) :
                  <Typography variant="h6" color="textSecondary" sx={{ m: 2 }}>No Addon Items to show</Typography>}
              </Box>
            </>}
        </Container>
      </Box>
      {addonList?.length ? (
        <TablePagination
          component="div"
          count={addonList?.length}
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

export default AddonList;
