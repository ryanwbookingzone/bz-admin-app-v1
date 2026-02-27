import React, { useState, useEffect } from 'react';
import type { FC, ChangeEvent } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  Avatar,
  Box,
  Button,
  Card,
  Checkbox,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
} from '@material-ui/core';
// import { Asf } from 'src/services';
import { useNavigate } from 'react-router';
import ArrowRightIcon from '../../../icons/ArrowRight';
import ImageIcon from '../../../icons/Image';
import PencilAltIcon from '../../../icons/PencilAlt';
import type { Business } from '../../../types/business';
import Scrollbar from '../../Scrollbar';
import Label from '../../Label';

interface BusinessListTableProps {
  products: Business[];
}

const getBusinessLabel = (status: any): JSX.Element => {
  const map = {
    true: {
      text: 'Active',
      color: 'success'
    },
    false: {
      text: 'Inactive',
      color: 'error'
    }
  };

  const { text, color }: any = map[status];

  return (
    <Label color={color}>
      {text}
    </Label>
  );
};

// const applyPagination = (
//   products: Business[],
//   page: number,
//   limit: number
// ): Business[] => products
// .slice(page * limit, page * limit + limit);

const BusinessListTable: FC<BusinessListTableProps> = (props) => {
  const { products, ...other } = props;
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const navigate = useNavigate();

  useEffect(() => {
    console.log('working');
  }, [limit, page]);

  const handleSelectAllProducts = (event: ChangeEvent<HTMLInputElement>): void => {
    setSelectedProducts(event.target.checked
      ? products.map((product) => product.id)
      : []);
  };

  const handlePageChange = (event: any, newPage: number): void => {
    setPage(newPage);
  };

  const handleLimitChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setLimit(parseInt(event.target.value, 10));
    setPage(0);
  };
  const getEditBusinessClick = (product: any) => {
    // navigate to businessCreate component
    navigate(`/app/businesses/new/${product.id}`, {
      state: {
        businessDetail: product
      }
    });
  };
  // Usually query is done on backend with indexing solutions
  // const paginatedProducts = applyPagination(products, page, limit);
  const paginatedProducts = products;
  const enableBulkActions = selectedProducts.length > 0;
  const selectedSomeProducts = selectedProducts.length > 0
    && selectedProducts.length < products.length;
  const selectedAllProducts = selectedProducts.length === products.length;

  return (
    <Card {...other}>
      {enableBulkActions && (
        <Box sx={{ position: 'relative' }}>
          <Box
            sx={{
              backgroundColor: 'background.paper',
              mt: '6px',
              pl: '4px',
              position: 'absolute',
              pr: '4px',
              width: '100%',
              zIndex: 2
            }}
          >
            <Checkbox
              checked={selectedAllProducts}
              color="primary"
              indeterminate={selectedSomeProducts}
              onChange={handleSelectAllProducts}
            />
            <Button
              color="primary"
              sx={{ ml: 2 }}
              variant="outlined"
            >
              Delete
            </Button>
            <Button
              color="primary"
              sx={{ ml: 2 }}
              variant="outlined"
            >
              Edit
            </Button>
          </Box>
        </Box>
      )}
      <Scrollbar>
        <Box sx={{ minWidth: 700 }}>
          <Table>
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
                  Status
                </TableCell>
                <TableCell>
                  Action
                </TableCell>
                <TableCell align="right">
                  View
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedProducts.map((product) => {
                const isProductSelected = selectedProducts.includes(product.id);

                return (
                  <TableRow
                    hover
                    key={product.id}
                    selected={isProductSelected}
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
                                  backgroundColor: 'background.default',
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
                                  backgroundColor: 'background.default',
                                  display: 'flex',
                                  height: 100,
                                  justifyContent: 'center',
                                  width: 100
                                }}
                              >
                                <ImageIcon fontSize="small" />
                              </Box>
                            )
                        }
                      </Box>
                    </TableCell>
                    <TableCell>
                      {`${product.firstName} ${product.lastName}`}
                    </TableCell>
                    <TableCell>
                      {product.email}
                    </TableCell>
                    <TableCell>
                      {product.phone}
                    </TableCell>
                    <TableCell>
                      {getBusinessLabel(product.status)}
                    </TableCell>
                    <TableCell>
                      <Button
                        color="primary"
                        size="small"
                        startIcon={<PencilAltIcon />}
                        variant="contained"
                        onClick={() => getEditBusinessClick(product)}
                      >
                        Edit
                      </Button>
                      {/* <IconButton
                        // component={RouterLink}
                        // to={`/businesses/new/${product.id}`}
                        onClick={() => getEditBusinessClick(product)}
                      >
                        <PencilAltIcon fontSize="small" />
                      </IconButton> */}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        component={RouterLink}
                        to={`/app/businesses/${product.id}`}
                      >
                        <ArrowRightIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <TablePagination
            sx={{ p: 0 }}
            component="div"
            count={products.length}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleLimitChange}
            page={page}
            rowsPerPage={limit}
            rowsPerPageOptions={[5, 10, 25]}
          />
        </Box>
      </Scrollbar>
    </Card>
  );
};

BusinessListTable.propTypes = {
  products: PropTypes.array.isRequired
};

export default BusinessListTable;
