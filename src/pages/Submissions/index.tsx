import React, { useEffect, useState } from "react";
import type { FC } from "react";
// import { Link as RouterLink } from 'react-router-dom';
import { Helmet } from "react-helmet-async";
import {
  Box,
  Container,
  Grid,
  Card,
  Typography,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Button,
  CardContent,
} from "@material-ui/core";
import useAuth from "src/hooks/useAuth";
import { PowerBIEmbed } from "../dashboard/PowerBIEmbed";
import { ROLES } from "src/constants";
import { Asf } from "src/services";

const Submissions: FC = () => {
  const { user } = useAuth();
  const [reportType, setReportType] = useState("default");
  const [showModal, setShowModal] = useState<string>("");
  const [submissionId, setSubmissionId] = useState<any>([]);
  const [bookingId, setBookingId] = useState<any>("");
  const [formId, setFormId] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmissionIdSelection = (event) => {
    event.preventDefault();
    const {
      detail: { dataPoints },
    } = event;
    if (dataPoints.length === 0) {
      return;
    }
    let identity = [];
    let newFormId = "";
    let error = false;
    dataPoints.forEach((data) => {
      data.identity.forEach((idn) => {
        if (idn.target.column === "submissionid") {
          identity.push(idn.equals.toString());
        }
        if (idn.target.column === "formid" || idn.target.column === "formID") {
          console.log("idn", idn);
          if (!newFormId) {
            newFormId = idn.equals;
            setFormId(newFormId.toString());
          } else {
            if (newFormId !== idn.equals) {
              setShowModal("Please select record with same formId");
              error = true;
            }
          }
        }
      });
    });
    if (!error) {
      setSubmissionId(identity);
    }
  };

  const handleBookingIdSeleciton = (event) => {
    event.preventDefault();
    const {
      detail: { dataPoints },
    } = event;
    if (dataPoints.length === 0) {
      return;
    }
    if (dataPoints.length > 1) {
      setShowModal("You can select only one booking id");
      return;
    }
    let identity = dataPoints[0].identity;
    console.log("identity", identity);
    const id = identity.find((val) => val.target.column === "bookingId");
    console.log("id", id);
    setBookingId(id.equals);
  };

  const handleAssociation = async () => {
    try {
      setLoading(true);
      const data = {
        bookingId,
        waiverSubmissions: {
          submissionId: submissionId,
          formId,
        },
      };
      const resp = await Asf.user.associateSubmission(data);
      console.log("resp", resp);
      setLoading(false);
      setShowModal('Association Successfull');
    } catch (e) {
      console.log("e", e);
      setShowModal(`${e.message} Please check if submission Id, Form Id and booking Id are correct`);
      setLoading(false);
    }
  };

  console.log("submissionId", submissionId);
  console.log("bookingId", bookingId);
  console.log("formId", formId);

  return (
    <>
      <Helmet>
        <title>Form Submissions</title>
      </Helmet>
      <Container className="bz-container" id="bz-calendar-h">
        <Grid container justifyContent="space-between" spacing={3}>
          <Grid item sx={{ mt: 2 }}>
            <Typography color="textPrimary" variant="h5">
              Form Submissions
            </Typography>
          </Grid>
        </Grid>
        <Box sx={{ mt: 3 }}>
          <Card
            sx={{
              mt: 3,
              py: 3,
            }}
          >
            <CardContent>
              <Typography color="textPrimary" variant="h6">
                Submission lists
              </Typography>
              <Typography color="textPrimary" variant="body1">
                {submissionId.length > 0
                  ? `Selected submissions list: ${submissionId.join(",")}`
                  : "Please select a submission id"}
              </Typography>
              {user && user.role !== ROLES.admin && (
                <div style={{ height: 300, overflowY: "auto" }}>
                  <PowerBIEmbed
                    reportType={reportType}
                    reportId="cd63ecce-350f-4ccb-b033-4ba1266fa649"
                    handleSubmissionIdSelection={handleSubmissionIdSelection}
                    isSubmissionSelection={true}
                  />
                </div>
              )}
              {user && user.role !== ROLES.admin && (
                <>
                  <Typography
                    color="textPrimary"
                    variant="h6"
                    sx={{ marginTop: "8px" }}
                  >
                    Booking Id
                  </Typography>
                  <Typography color="textPrimary" variant="body1">
                    {bookingId
                      ? `Selected booking Id: ${bookingId}`
                      : "Please select a booking id"}
                  </Typography>
                  <div style={{ height: 300, overflowY: "auto" }}>
                    <PowerBIEmbed
                      reportType={reportType}
                      isSubmissionSelection={true}
                      reportId="cc39c1e0-6e3c-4298-a0b5-6a279cb72ef8"
                      handleBookingIdSeleciton={handleBookingIdSeleciton}
                    />
                  </div>
                </>
              )}
              <Button
                onClick={handleAssociation}
                sx={{ marginTop: "20px" }}
                variant="contained"
                color="primary"
                disabled={submissionId.length === 0 || !bookingId || loading}
              >
                Save
              </Button>
            </CardContent>
          </Card>
        </Box>
      </Container>
      <Dialog open={!!showModal} onClose={() => setShowModal("")}>
        <DialogTitle>Warning</DialogTitle>
        <DialogContent>
          <Typography color="textPrimary" variant="body1">
            {showModal}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowModal("")}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
export default Submissions;
