import React, { useState, useEffect } from 'react';
import type { FC, ChangeEvent } from 'react';
import {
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
} from '@material-ui/core';
import SearchIcon from '../../../icons/Search';
import { Asf } from '../../../services';
import EditIcon from '@material-ui/icons/Edit';
import { DropDownNew } from 'src/components/common';
import useAuth from 'src/hooks/useAuth';
import Label from 'src/components/Label';
import { useNavigate } from 'react-router-dom';

const applyPagination = (
  categories: any[],
  page: number,
  limit: number
): any[] => categories.slice(page * limit, page * limit + limit);

const AccountingCategoryList: FC<any> = (props) => {
  const { businessId } = props;
  const { user } = useAuth();
  const [page, setPage] = useState<number>(0);
  const [limit, setLimit] = useState<number>(10);
  const [categoryList, setCategoryList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [paginatedCategories, setPaginatedCategories] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (businessId) {
      getAccountingCategories();
    }
  }, []);

  const handleSearch = (value: string) => {
    value = value.toLowerCase();
    const result = categoryList.filter((category) =>
      category.serviceCatName.toLowerCase().includes(value)
    );
    setPaginatedCategories(applyPagination(result, page, limit));
  };

  const handlePageChange = (event: any, newPage: number): void => {
    setPage(newPage);
    setPaginatedCategories(applyPagination(categoryList, newPage, limit));
  };

  const handleLimitChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setLimit(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getAccountingCategories = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getAccountingCategoryList(businessId); // Adjust based on your service
      setCategoryList(response.data);
      setPaginatedCategories(applyPagination(response.data, page, limit));
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const handleCategoryStatus = async (newStatus: number, category: any) => {
    try {
      const requestPayload = {
        serviceCatId: category.serviceCatId,
        enable: newStatus,
        businessId: businessId
      };
      const response = await Asf.user.accountingCategoryStatusUpdate(requestPayload);
      if (response.status === 200 || response.status === 201) {
        getAccountingCategories();
      }
    } catch (error) {
      console.error('Error updating category status:', error);
    }
  };

  const handleEditClick = (category: any) => {
    navigate(`/app/accounting/edit/${category.id}`, {
      state: {
        businessId: businessId,
        categoryDetail: category
      },
    });
  };

  return (
    <Card>
      <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', p: 2 }}>
        <Box sx={{ flex: '0 0 80%', mr: 2, mb: 1 }}>
          <TextField
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
            onChange={(event): void => handleSearch(event.target.value)}
            placeholder="Search categories"
            variant="outlined"
          />
        </Box>
      </Box>
      <Box sx={{ minWidth: 700 }}>
        {isLoading ? (
          <Skeleton variant="rectangular" width="100%" height={300} />
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedCategories.map((category) => (
                <TableRow hover key={category.id}>
                  <TableCell>{category.serviceCatName}</TableCell>
                  <TableCell>{category.serviceCatDescription}</TableCell>
                  <TableCell>
                    <DropDownNew
                      status={category.enable}
                      value={(category.enable === 'true' || category.enable === true) ? 0 : 1}
                      defaultValue={category.enable}
                      onChange={(newStatus) => handleCategoryStatus(newStatus, category)}
                      color={(category.enable === 'true' || category.enable === true) ? 'primary' : 'secondary'}
                      type='button'
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={() => handleEditClick(category)}>
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        <TablePagination
          component="div"
          count={categoryList.length}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleLimitChange}
          page={page}
          rowsPerPage={limit}
          rowsPerPageOptions={[5, 10, 25]}
        />
      </Box>
    </Card>
  );
};

export default AccountingCategoryList;
