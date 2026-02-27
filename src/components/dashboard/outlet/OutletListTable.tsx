import React, { useState, useEffect } from 'react';
import type { FC, ChangeEvent } from 'react';
import ReactPlayer from 'react-player';
import { useNavigate, useLocation } from 'react-router-dom';
import type { Location } from 'history';
import PropTypes from 'prop-types';
import {
  Avatar,
  Box,
  Card,
  IconButton,
  InputAdornment,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  // Typography,
  // CircularProgress
} from '@material-ui/core';
import Scrollbar from 'src/components/Scrollbar';
import { Spinner } from 'src/components/common';
import useAuth from 'src/hooks/useAuth';
import SearchIcon from '../../../icons/Search';
import ArrowRightIcon from '../../../icons/ArrowRight';
import ImageIcon from '../../../icons/Image';
import { Asf } from '../../../services';

// interface BusinessListTableProps {
//   products: Business[];
// }

const applyPagination = (
  products: any[],
  page: number,
  limit: number
): any[] => products
  .slice(page * limit, page * limit + limit);

const OutletListTable: FC<any> = (props) => {
  const { businessId, ...other } = props;
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [outletList, setOutletList] = useState<any[]>([]);
  // const location = useLocation() as Location<LocationState>;
  // const [searchResults, setSearchResults] = React.useState([]);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [paginatedProducts, setPaginatedProducts] = useState([]);
  const outletPage = localStorage.getItem('page');
  const outletLimit = localStorage.getItem('limit');

  const handleSearch = (value) => {
    value = value.toLowerCase();
    const result = outletList.filter((outlet) => (outlet.name).toLowerCase().includes(value));
    setPaginatedProducts(result);
  };

  const handlePageChange = (event: any, newPage: number): void => {
    setPage(newPage);
    setPaginatedProducts(applyPagination(outletList, newPage, limit));
  };

  const handleLimitChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setLimit(parseInt(event.target.value, 10));
    setPage(0);
  };

  // const handleQueryChange = (event: ChangeEvent<HTMLInputElement>): void => {
  //   setQuery(event.target.value);
  //   handleSearch(event.target.value);
  // };

  // const paginatedProducts = applyPagination(outlets, page, limit);

  const getBusinessOutlets = async (): Promise<void> => {
    setIsLoading(true);
    let response;
    try {
      if (user.role === 'MGR') {
        response = await Asf.user.getManagerOutletList(user.id);
        console.log(response);
      } else {
        response = await Asf.user.getBusinessOutlets(businessId);
        console.log(response);
      }
      setOutletList(response.outlets);
      setPaginatedProducts(applyPagination(response.outlets, page, limit));
      console.log(response);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const handleOutletClick = (product) => {
    if (user.role === 'ADM') {
      if (product.businessId && product.id) {
        navigate(`/app/businesses/${product.businessId}/${product.id}`, {
          state: {
            businessId: product.businessId,
          }
        });
      }
    } else {
      if (product.id) {
        navigate(`/app/outlets/${product.id}`, {
          state: {
            businessId: product.businessId,
          }
        });
      }
    }
    localStorage.setItem('page', page.toString());
    localStorage.setItem('limit', limit.toString());
  };

  useEffect(() => {
    getBusinessOutlets();
  }, [limit, page]);

  useEffect(() => {
    if (outletPage && outletLimit) {
      setPage(parseInt(outletPage));
      setLimit(parseInt(outletLimit));
    } else {
      setPage(0);
      setLimit(10);
    }
  }, []);

  return (
    <>
      {/* <Spinner show={isLoading} /> */}
      <Card {...other}>
        <Box
          sx={{
            alignItems: 'center',
            display: 'flex',
            flexWrap: 'wrap',
            m: -1,
            p: 2
          }}
        >
          <Box
            sx={{
              m: 1,
              maxWidth: '100%',
              width: 500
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
              placeholder="Search outlets"
              // value={query}
              variant="outlined"
            />
          </Box>
        </Box>
        <Scrollbar>
          <Box sx={{ minWidth: 700 }}>
            {isLoading ? <Skeleton variant="rectangular" width='100%' height={300} />
              :
              <Table sx={{ p: 4 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>
                      Logo
                    </TableCell>
                    <TableCell>
                      Name
                    </TableCell>
                    <TableCell>
                      Email
                    </TableCell>
                    <TableCell>
                      Phone
                    </TableCell>
                    <TableCell>
                      Location
                    </TableCell>
                    <TableCell>
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedProducts.map((product) => {
                    const e = 'working';
                    console.log(e);
                    return (
                      <TableRow
                        hover
                        key={product.id}
                      >
                        <TableCell>
                          <Box
                            sx={{
                              alignItems: 'center',
                              display: 'flex'
                            }}
                          >
                            {
                              product.imageUrl
                                ? (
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
                                : (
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
                                  >
                                    {/* <ImageIcon fontSize="small" /> */}
                                    <ReactPlayer
                                      // className=[any_class_name]
                                      light={true}
                                      url={product.videoUrl}
                                      playing
                                      sx={{ height: 100, width: 100 }}
                                    />
                                  </Box>
                                )
                            }
                          </Box>
                        </TableCell>
                        <TableCell>
                          {product.name}
                        </TableCell>
                        <TableCell>
                          {product.email}
                        </TableCell>
                        <TableCell>
                          {product.phone}
                        </TableCell>
                        <TableCell>
                          {product.address.country}
                        </TableCell>
                        <TableCell>
                          <IconButton
                            onClick={() => handleOutletClick(product)}
                          >
                            <ArrowRightIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            }
            <TablePagination
              component="div"
              count={outletList?.length}
              onPageChange={handlePageChange}
              onRowsPerPageChange={handleLimitChange}
              page={page}
              rowsPerPage={limit}
              rowsPerPageOptions={[5, 10, 25]}
            />
          </Box>
          {/* ) : (
            <Box sx={{ minWidth: 700 }}>
              <Typography
                sx={{ ml: 3, my: 3, alignContent: 'center' }}
              >
                No Outlet Found
              </Typography>

            </Box>
          )} */}

        </Scrollbar>
      </Card>
    </>
  );
};

OutletListTable.propTypes = {
  businessId: PropTypes.string
};

export default OutletListTable;
