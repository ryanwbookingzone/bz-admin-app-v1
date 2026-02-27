import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Box,
  // Button,
  // Card,
  // CardActions,
  // CardContent,
  // CardHeader,
  Container,
  Grid,
  Typography,
  Radio,
  RadioGroup,
  FormControl,
  FormControlLabel,
  FormLabel
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import useAuth from 'src/hooks/useAuth';
import useSettings from '../../hooks/useSettings';
// import ArrowRightIcon from '../../icons/ArrowRight';
// import BriefcaseIcon from '../../icons/Briefcase';
// import DownloadIcon from '../../icons/Download';
// import ExternalLinkIcon from '../../icons/ExternalLink';
// import InformationCircleIcon from '../../icons/InformationCircle';
// import PlusIcon from '../../icons/Plus';
// import UsersIcon from '../../icons/Users';
import gtm from '../../lib/gtm';
import { ROLES } from 'src/constants';

import { PowerBIEmbed } from './PowerBIEmbed';
import { StripoEditor } from './StripoEditor';
import { loadDemoTemplate } from "./stripo.helpers";

const Overview: FC = () => {
  const { settings } = useSettings();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [reportType, setReportType] = useState("default");
  const [html, setHtml] = useState('');
  const [css, setCss] = useState('');
  const [isPowerBIRender, setIsPowerBIRender] = useState<boolean>(true);


  useEffect(() => {
    gtm.push({ event: 'page_view' });
    loadDemoTemplate(({ html, css }) => {
      setHtml(html);
      setCss(css)
    })
  }, []);

  const reportTypes = [
    { value: 'default', label: 'Default' },
    { value: 'paginated', label: 'Paginated' },
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard: Overview</title>
      </Helmet>
      <Box
        sx={{
          backgroundColor: 'background.default',
          minHeight: '100%',
          py: 8
        }}
      >
        <Container maxWidth={settings.compact ? 'xl' : false}>
          <Grid
            container
            spacing={3}
          >
            <Grid
              alignItems="center"
              container
              justifyContent="space-between"
              spacing={3}
              item
              xs={12}
            >
              <Grid item>
                <Typography
                  color="textSecondary"
                  variant="overline"
                >
                  { }
                </Typography>
                <Typography
                  color="textPrimary"
                  variant="h5"
                >
                  {`${t('overview.title')} ${user.firstName} ${user.lastName}`}
                </Typography>
                <Typography
                  color="textSecondary"
                  variant="subtitle2"
                >
                  {t('overview.description')}
                </Typography>
                <Box sx={{ mt: 1 }}>
                  <Typography
                    color="textPrimary"
                    variant="h4"
                  >
                    <FormControl>
                        <FormLabel>Report Type: </FormLabel>
                        <RadioGroup
                          row
                          aria-label="position"
                          // defaultValue={reportType}
                          // onChange={() => handleOnReportTypeChange()}
                        >
                          {reportTypes.map((r) => (
                            <FormControlLabel
                              checked={r.value === reportType ? true : false}
                              value={r.value}
                              control={<Radio color="primary" />}
                              label={r.label}
                              onChange={() => setReportType(r.value)}
                              labelPlacement="start"
                              name="reportType"
                            />
                          ))}
                        </RadioGroup>
                      </FormControl>
                  </Typography>
                </Box>
              </Grid>
            </Grid>
            {/* <Grid
              item
              md={6}
              xs={12}
            >
              <Card>
                <CardHeader
                  disableTypography
                  subheader={(
                    <Typography
                      color="textPrimary"
                      variant="h6"
                    >
                      Find your dream job
                    </Typography>
                  )}
                  title={(
                    <Box
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                        pb: 2
                      }}
                    >
                      <BriefcaseIcon color="primary" />
                      <Typography
                        color="textPrimary"
                        sx={{ pl: 1 }}
                        variant="h6"
                      >
                        Jobs
                      </Typography>
                    </Box>
                  )}
                  sx={{ pb: 0 }}
                />
                <CardContent sx={{ pt: '8px' }}>
                  <Typography
                    color="textSecondary"
                    variant="body2"
                  >
                    Lorem ipsum dolor sit amet, consectetur adipiscing
                    elit,
                    sed do eiusmod tempor incididunt ut labore et dolore
                    magna aliqua.
                  </Typography>
                </CardContent>
                <CardActions
                  sx={{
                    backgroundColor: 'background.default',
                    p: 2
                  }}
                >
                  <Button
                    color="primary"
                    endIcon={<ArrowRightIcon fontSize="small" />}
                    variant="text"
                  >
                    Search Jobs
                  </Button>
                </CardActions>
              </Card>
            </Grid> */}
            {/* <Grid
              item
              md={6}
              xs={12}
            >
              <Card>
                <CardHeader
                  disableTypography
                  subheader={(
                    <Typography
                      color="textPrimary"
                      variant="h6"
                    >
                      Need help figuring things out?
                    </Typography>
                  )}
                  title={(
                    <Box
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                        pb: 2
                      }}
                    >
                      <InformationCircleIcon color="primary" />
                      <Typography
                        color="textPrimary"
                        sx={{ pl: 1 }}
                        variant="h6"
                      >
                        Help Center
                      </Typography>
                    </Box>
                  )}
                  sx={{ pb: 0 }}
                />
                <CardContent sx={{ pt: '8px' }}>
                  <Typography
                    color="textSecondary"
                    variant="body2"
                  >
                    Lorem ipsum dolor sit amet, consectetur adipiscing
                    elit,
                    sed do eiusmod tempor incididunt ut labore et dolore
                    magna aliqua.
                  </Typography>
                </CardContent>
                <CardActions
                  sx={{
                    backgroundColor: 'background.default',
                    p: 2
                  }}
                >
                  <Button
                    color="primary"
                    endIcon={<ExternalLinkIcon fontSize="small" />}
                    variant="text"
                  >
                    Help Center
                  </Button>
                </CardActions>
              </Card>
            </Grid> */}
            {/* <Grid
              item
              md={6}
              xs={12}
            >
              <Card>
                <CardHeader
                  disableTypography
                  subheader={(
                    <Typography
                      color="textPrimary"
                      variant="h6"
                    >
                      Download our Free PDF and learn how to
                      get more job leads
                    </Typography>
                  )}
                  title={(
                    <Box
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                        pb: 2
                      }}
                    >
                      <DownloadIcon color="primary" />
                      <Typography
                        color="textPrimary"
                        sx={{ pl: 1 }}
                        variant="h6"
                      >
                        Download
                      </Typography>
                    </Box>
                  )}
                  sx={{ pb: 0 }}
                />
                <CardContent sx={{ pt: '8px' }}>
                  <Typography
                    color="textSecondary"
                    variant="body2"
                  >
                    Lorem ipsum dolor sit amet, consectetur adipiscing
                    elit,
                    sed do eiusmod tempor incididunt ut labore et dolore
                    magna aliqua.
                  </Typography>
                </CardContent>
                <CardActions
                  sx={{
                    backgroundColor: 'background.default',
                    p: 2
                  }}
                >
                  <Button
                    color="primary"
                    endIcon={<DownloadIcon fontSize="small" />}
                    variant="outlined"
                  >
                    Download Free PDF
                  </Button>
                </CardActions>
              </Card>
            </Grid> */}
            {/* <Grid
              item
              md={6}
              xs={12}
            >
              <Card>
                <CardHeader
                  disableTypography
                  subheader={(
                    <Typography
                      color="textPrimary"
                      variant="h6"
                    >
                      Contacts allow you to manage your
                      company contracts
                    </Typography>
                  )}
                  title={(
                    <Box
                      sx={{
                        alignItems: 'center',
                        display: 'flex',
                        pb: 2
                      }}
                    >
                      <UsersIcon color="primary" />
                      <Typography
                        color="textPrimary"
                        sx={{ pl: 1 }}
                        variant="h6"
                      >
                        Contacts
                      </Typography>
                    </Box>
                  )}
                  sx={{ pb: 0 }}
                />
                <CardContent sx={{ pt: '8px' }}>
                  <Typography
                    color="textSecondary"
                    variant="body2"
                  >
                    Lorem ipsum dolor sit amet, consectetur adipiscing
                    elit,
                    sed do eiusmod tempor incididunt ut labore et dolore
                    magna aliqua.
                  </Typography>
                </CardContent>
                <CardActions
                  sx={{
                    backgroundColor: 'background.default',
                    p: 2
                  }}
                >
                  <Button
                    color="primary"
                    endIcon={<ArrowRightIcon fontSize="small" />}
                    variant="outlined"
                  >
                    My Contacts
                  </Button>
                </CardActions>
              </Card>
            </Grid> */}
          </Grid>
          {user && user.role !== ROLES.admin && isPowerBIRender ?
            <PowerBIEmbed reportType={reportType} handleRender={(value) => setIsPowerBIRender(value)} />
            : null}
          {/* {
            html && css
            &&
            <StripoEditor
              pluginId="d6549d2002cc456fb32a4ab06d66060b"
              secretKey="adc89f87dd574a8cb620655095790b0e"
              html={html}
              css={css}
            />
          } */}
        </Container>
      </Box>
    </>
  );
};

export default Overview;
