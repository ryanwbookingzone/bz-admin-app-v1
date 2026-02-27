import { useEffect } from "react";
import type { FC } from "react";
import { Helmet } from "react-helmet-async";
import {
  Box,
  Breadcrumbs,
  Container,
  Grid,
  Typography,
  Link,
  Button,
} from "@material-ui/core";
import { useTranslation } from "react-i18next";
import useSettings from "../../hooks/useSettings";
import ChevronRightIcon from "../../icons/ChevronRight";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import gtm from "../../lib/gtm";
import ArrowLeftIcon from "../../icons/ArrowLeft";

const UserPermission: FC = ({ children }) => {
  const { settings } = useSettings();
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    gtm.push({ event: "page_view" });
  }, []);

  const renderBackButton = () => {
    if (
      location.pathname.includes("/edit") ||
      location.pathname.includes("/create")
    ) {
      return true;
    }
    return false;
  };

  return (
    <>
      <Helmet>
        <title>User Permissions | Booking Zone</title>
      </Helmet>
      <Box
        sx={{
          backgroundColor: "background.default",
          minHeight: "100%",
          py: 8,
        }}
      >
        <Container maxWidth={settings.compact ? "xl" : false}>
          <Grid container justifyContent="space-between" spacing={3}>
            <Grid item>
              <Typography color="textPrimary" variant="h5">
                {t("userAccess.title")}
              </Typography>
              <Breadcrumbs
                aria-label="breadcrumb"
                separator={<ChevronRightIcon fontSize="small" />}
                sx={{ mt: 1 }}
              >
                <Typography color="textSecondary" variant="subtitle2">
                  {t("userAccess.title")}
                </Typography>
                <Link
                  color="textPrimary"
                  component={RouterLink}
                  to="/app/useraccess/"
                  variant="subtitle2"
                >
                  {t("userAccess.list")}
                </Link>
                {location.pathname.includes("/edit") && (
                  <Typography color="textSecondary" variant="subtitle2">
                    {t("userAccess.edit")}
                  </Typography>
                )}
                {location.pathname.includes("/create") && (
                  <Typography color="textSecondary" variant="subtitle2">
                    {t("userAccess.create")}
                  </Typography>
                )}
              </Breadcrumbs>
            </Grid>
            {renderBackButton() && (
              <Grid item>
                <Button
                  color="primary"
                  startIcon={<ArrowLeftIcon fontSize="small" />}
                  sx={{ mt: 1 }}
                  variant="outlined"
                  onClick={() => navigate("/app/useraccess")}
                >
                  Back
                </Button>
              </Grid>
            )}
          </Grid>
          <Box sx={{ mt: 3 }}>{children}</Box>
        </Container>
      </Box>
    </>
  );
};

export default UserPermission;
