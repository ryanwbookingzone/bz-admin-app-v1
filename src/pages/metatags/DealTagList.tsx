import { Box, Container, Grid, Table, TableCell, TableHead, TableRow, TableBody, InputAdornment, TextField, Typography, IconButton, TablePagination, Button, Skeleton, Avatar } from '@material-ui/core';
import React, { useState, useEffect, ChangeEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import useAuth from 'src/hooks/useAuth';
import useSettings from 'src/hooks/useSettings';
import { Asf } from 'src/services';
import { useTranslation } from 'react-i18next';
import ArrowRightIcon from 'src/icons/ArrowRight';
import Label from 'src/components/Label';
// import gtm from 'src/lib/gtm';
import { Utils } from 'src/services/Utils';

const tableHeader = [
  { key: 'Tag Name', value: 'tagName' },
  { key: 'Deals', value: 'deals' },
  { key: 'Status', value: 'status' },
  { key: 'Flip UI', value: 'flip' },
  { key: 'Action', value: 'action' }
];

const applyPagination = (
  order: any[],
  page: number,
  limit: number
): any[] => order
  .slice(page * limit, page * limit + limit);

const DealTagList = (props: any) => {
  const { outletId, businessId } = props;
  const { settings } = useSettings();
  const params: any = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [tagList, setTagList] = useState<any>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [limit, setLimit] = useState<number>(5);
  const [searchResults, setSearchResults] = useState([]);
  const [page, setPage] = useState<number>(0);
  const [planList, setPlanList] = useState<any>([]);
  const [selectedTheme, setSelectedTheme] = useState(settings.theme);

  useEffect(() => {
    setSelectedTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    // useEffect
  }, [limit, page]);

  useEffect(() => {
    getDealTagList();
    getServiceList();
  }, []);

  useEffect(() => {
    // get updated plan name
    if (tagList) {
      setIsLoading(true);
      let list: any = JSON.parse(JSON.stringify(tagList));
      list.map((tag) => {
        for (let i = 0; i < tag.planList.length; i++) {
          const planData = planList.find((plan) => plan.value === tag.planList[i].planId);
          if (planData && planData.title !== tag.planList[i].planName) {
            tag.planList[i].planName = planData.title;
          }
        }
      });
      setTagList(list);
      setIsLoading(false);
    }
  }, []);

  const handleDealTags = (item?: any) => {
    navigate(`/app/outlets/${params.outletId}/deal-tags/add`, {
      state: {
        tagList,
        ...props
      }
    });
  };

  const getDealTagList = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const res = await Asf.user.getDealTagList(businessId, outletId);
      setTagList(res.tagDealsDetails);
    } catch (error) {
      console.log('Error', error);
    }
    setIsLoading(false);
  };

  const getServiceList = async () => {
    setIsLoading(true);
    try {
      const response = await Asf.user.getOutletServiceList(outletId);
      console.log('ServiceList', response.services);
      const index = response.services.findIndex((ind) => ind.serviceId === 'BOWLING');
      getPlanList(response.services[index]);
    } catch (error) {
      console.log('Error', error);
      setIsLoading(false);
    }
  };

  const getPlanList = async (serviceDetail) => {
    try {
      const response = await Asf.user.getServicePlanList(serviceDetail.outletId, serviceDetail.serviceId, serviceDetail.id, 'BUY_NOW', '', '', '', '');
      let newList = [];
      response.serviceItems.forEach((item) => {
        newList.push({
          title: item.title,
          value: item.id
        })
      })
      setPlanList(newList);
      setIsLoading(false);
      console.log('planList = ', response.serviceItems);
    } catch (error) {
      console.log('Error', error);
      setIsLoading(false);
    }
  };

  const handlePageChange = (event: any, newPage: number): void => {
    setPage(newPage);
    setSearchResults(applyPagination(tagList, newPage, limit));
  };

  const handleLimitChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setLimit(parseInt(event.target.value, 10));
    setPage(0);
  };

  const showPlans = (tempList) => {
    let items = [];
    if (tempList && tempList.length) {
      for (let i = 0; i <= (tempList.length - 1); i++) {
        items.push(
          <Box sx={{ mb: 1, mt: 1, minWidth: '120px', display: 'inline-block', mr: 1, backgroundColor: selectedTheme && (selectedTheme === 'DARK' || selectedTheme === 'NATURE') ? '#3d4b5c' : '#E6F1FF', borderRadius: '8px' }}>
            <Grid container spacing={1}>
              <Grid item>
                <Typography
                  sx={{ m: 1 }}
                  variant="body2"
                  color="textPrimary"
                >
                  {tempList[i].planName}
                </Typography>
              </Grid>
              {/* <Grid item>
                <Box sx={{ minWidth: '30px', display: 'inline-block', backgroundColor: selectedTheme && (selectedTheme === 'NATURE') ? '#01AB56' : '#688EFF', textAlign: 'center', borderRadius: '8px', p: 1 }}>
                  {tempList[i].priority}
                </Box>
              </Grid> */}
            </Grid>
          </Box>
        )
      };
    }
    return items;
  };

  // const getImage = (product) => {
  //   return (
  //     <Box
  //       sx={{
  //         alignItems: 'center',
  //         backgroundColor: 'white',
  //         display: 'flex',
  //         height: 100,
  //         justifyContent: 'center',
  //         overflow: 'hidden',
  //         width: 100,
  //         '& img': {
  //           height: 'auto',
  //           width: '100%'
  //         }
  //       }}
  //       boxShadow={2}
  //       borderRadius={1}
  //     >
  //       <Avatar
  //         variant="rounded"
  //         sx={{ width: '100px', height: '100px', backgroundColor: 'white' }}
  //       >
  //         <img
  //           src={product.imageUrl}
  //           alt="Product"
  //         />
  //       </Avatar>
  //     </Box>
  //   )
  // }

  return (
    <>
      <Helmet>
        <title>Deal Tags</title>
      </Helmet>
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
                        onClick={() => handleDealTags()}
                      >
                        {tagList && tagList.length ? `${t('button.update')} Deal Tag` : `${t('button.add')} Deal Tag`}
                      </Button>
                    </Grid>
                  ) : null}
                </Grid>
                {tagList?.length ? (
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
                    {tagList.map((item) => {
                      const e = 'working';
                      console.log(e);
                      return (
                        <TableBody>
                          <TableRow hover>
                            {/* <TableCell
                              variant="head"
                            >
                              {getImage(item)}
                            </TableCell> */}
                            <TableCell>
                              {item.tagName}
                            </TableCell>
                            <TableCell>
                              {showPlans(item.planList)}
                              {/* {item.planList && item.planList.map((plan, i) => `${plan.planName}${item.planList.length > 1 ? item.planList.length === (i + 1) ? '' : ', ' : ''}`)} */}
                            </TableCell>
                            <TableCell>
                              <Label color={Utils.getBoolean(item.status) ? 'success' : 'error'}>
                                {Utils.getBoolean(item.status) ? 'Active' : 'InActive'}
                              </Label>
                            </TableCell>
                            <TableCell>
                              <Label color={Utils.getBoolean(item.flipUI) ? 'success' : 'error'}>
                                {Utils.getBoolean(item.flipUI) ? 'Enabled' : 'Disabled'}
                              </Label>
                            </TableCell>
                            <TableCell>
                              <IconButton
                                onClick={() => handleDealTags(item)}
                              >
                                <ArrowRightIcon fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      );
                    })}
                  </Table>
                ) :
                  <Typography variant="h6" color="textSecondary" sx={{ m: 2 }}>{t('noDealTagText')}</Typography>}
              </Box>
            </>}
        </Container>
      </Box>
      {tagList?.length ? (
        <TablePagination
          component="div"
          count={tagList?.length}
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

export default DealTagList;
