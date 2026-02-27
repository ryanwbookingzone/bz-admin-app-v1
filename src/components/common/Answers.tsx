import React, { FC, useEffect, useState } from "react";
import { Asf } from "src/services";
import { useSnackbar } from "notistack";
import {
  Typography,
  TextField,
  Grid,
  Button,
  Collapse,
  Box,
} from "@material-ui/core";
import { LoadingButton } from "@material-ui/lab";
import './common.css';
import { useDispatch, useSelector } from "src/store";
import { setBookingDetail, setCustomerDetails, setPlanQuestions } from "src/slices/calendar";
import moment from "moment";
import { deploymentTime } from "src/constants";
import { Utils } from "src/services/Utils";
import { alpha } from '@material-ui/core/styles';
import VisibilityIcon from '@material-ui/icons/Visibility';
import VisibilityOffIcon from '@material-ui/icons/VisibilityOff';

interface Submission {
  submissionId: string;
  value: any;
  timestamp?: number;
}

interface Question {
  id: string;
  question: string;
  type: number;
  answer: string;
  submissions?: Submission[];
  jotformKey?: string;
  placement?: number;
  jotFormAnsUpdate?: boolean;
}

interface AnswerProps {
  planQuestions: Question[];
  bookingDetail: any;
  handleBookingDetail: (bookingDetail: any) => void;
}

const Answers: FC<AnswerProps> = ({ planQuestions, bookingDetail, handleBookingDetail = () => { } }) => {
  const { customerDetails } = useSelector((state) => state.calendar);
  const { enqueueSnackbar } = useSnackbar();
  const [ansLoading, setAnsLoading] = useState(false);
  const [custDetails, setCustDetails] = useState<any>(customerDetails);
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([]);
  const [isHonorUpdated, setIsHonorUpdated] = useState<boolean>(false);
  const [isHostUpdated, setIsHostUpdated] = useState<boolean>(false);
  const [expandedQuestions, setExpandedQuestions] = useState<Record<string, boolean>>({});
  const [hostQuestion, setHostQuestion] = useState<Question | null>(null);
  const dispatch = useDispatch();

  useEffect(() => {
    setCustDetails(customerDetails);
  }, [customerDetails]);

  useEffect(() => {
    const filtered = [];
    if (planQuestions && planQuestions.length) {
      planQuestions.forEach((ques) => {
        if (ques.type !== 4) {
          filtered.push(ques);
        }
      })
      setFilteredQuestions(filtered);
      setHostQuestion(planQuestions.find((ques) => ques.type === 4));
    } else {
      setFilteredQuestions([]);
      setHostQuestion(null);
    }
  }, [planQuestions]);

  const handleQuesAnsChange = (e: any) => {
    let answers = JSON.parse(JSON.stringify(planQuestions));
    answers.forEach((ques: any) => {
      if (ques.id === e.target.name) {
        ques.answer = e.target.value;
        if (ques.type === 1 || ques.type === 2) {
          setIsHonorUpdated(true);
        } else if (ques.type === 4) {
          setIsHostUpdated(true);
        }

        if (ques.type === 1 || ques.type === 2) {
          handleCustomerDetails(ques.type === 1 ? "guestHonorName" : "guestHonorAge", e);
        }
      }
    })
    dispatch(setPlanQuestions(answers));
  }

  const handleSubmissionChange = (questionId: string, submissionId: string, value: any, field?: string) => {
    let answers = JSON.parse(JSON.stringify(planQuestions));
    answers.forEach((ques: Question) => {
      if (ques.id === questionId && ques.submissions) {
        const submissionIndex = ques.submissions.findIndex(sub => sub.submissionId === submissionId);
        if (submissionIndex !== -1) {
          if (field) {
            // Handle nested object values
            ques.submissions[submissionIndex].value = {
              ...ques.submissions[submissionIndex].value,
              [field]: value
            };
          } else {
            // Handle simple string values
            ques.submissions[submissionIndex].value = value;
          }
        }
      }
    });
    dispatch(setPlanQuestions(answers));
  };

  const toggleExpand = (questionId: string) => {
    setExpandedQuestions(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }));
  };

  {/**this function is to get edit v2 request body */ }
  const handleUpdateRequest = () => {
    let updatedJson: any = {};
    updatedJson.update = {};
    updatedJson.businessId = bookingDetail.businessId;
    updatedJson.outletId = bookingDetail.outletId;
    updatedJson.bookingId = bookingDetail.bookingId;
    updatedJson.itemId = bookingDetail.itemId;
    updatedJson.status = bookingDetail.status;
    updatedJson.backgroundColor = bookingDetail.backgroundColor;
    if (!moment(parseInt(updatedJson.update.createdDate)).isBefore(moment(deploymentTime))) {
      updatedJson.newVer = true;
    } else {
      updatedJson.newVer = false;
    }

    return updatedJson;
  };

  const handleSaveAnswers = async () => {
    try {
      setAnsLoading(true);
      if (planQuestions && planQuestions.length) {
        let quesReq = {
          bookingId: bookingDetail.bookingId,
          outletId: bookingDetail.outletId,
          items: [
            {
              itemId: bookingDetail.itemId,
              answers: planQuestions && planQuestions.length ? planQuestions : []
            }
          ]
        }
        const updateQues = await Asf.user.updateBookingAnswers(quesReq);

        // update booking with title as guest of honor name
        if (updateQues.status === 200 || updateQues.status === 201) {
          let updateReq;
          if ((isHonorUpdated || (isHostUpdated && getQuestionTitle(4, 'isPresent'))) && (planQuestions && planQuestions.length)) {
            const index = planQuestions.findIndex((ques: any) => ques.type === 1);
            const partyIndex = planQuestions.findIndex((ques: any) => ques.type === 4);
            const honorAgeIndex = planQuestions.findIndex((ques: any) => ques.type === 2);
            updateReq = handleUpdateRequest();
            updateReq.region = bookingDetail.region;
            updateReq.update = Utils.copy(bookingDetail);
            // party host
            if (partyIndex !== -1 && planQuestions[partyIndex]) { // party host present in questions
              updateReq.update.customerDetails.bookingHost = planQuestions[partyIndex].answer;
            } else if (!getQuestionTitle(4, 'isPresent') && isHostUpdated) { // party host not present in questions
              updateReq.update.customerDetails.bookingHost = custDetails.bookingHost;
            }
            // guest of honor name
            if (index !== -1 && planQuestions[index]) {
              updateReq.update.title = planQuestions[index].answer;
              updateReq.update.customerDetails.guestHonorName = planQuestions[index].answer;
            }
            // guest of honor age
            if (honorAgeIndex !== -1 && planQuestions[honorAgeIndex]) {
              updateReq.update.customerDetails.guestHonorAge = planQuestions[honorAgeIndex].answer;
            }
            const response = await Asf.user.fullEditBooking(updateReq);
            if (response.status === 200) {
              setIsHonorUpdated(false);
              setIsHostUpdated(false);
              handleBookingDetail(response.booking);
            }
          } else if (!getQuestionTitle(4, 'isPresent') && isHostUpdated) {
            let custReq = {
              outletId: bookingDetail.outletId,
              bookingId: bookingDetail.bookingId,
              itemId: bookingDetail.itemId,
              customerDetails: custDetails
            }
            const updateDetail = await Asf.user.updateBookingCustomerDetails(custReq);
            if (updateDetail.status === 200) {
              let updatedBooking = { ...bookingDetail, customerDetails: updateDetail.data.customerDetails };
              setIsHonorUpdated(false);
              setIsHostUpdated(false);
              handleBookingDetail(updatedBooking);
              dispatch(setBookingDetail(updatedBooking));
              dispatch(setCustomerDetails(updateDetail.data.customerDetails));
            }
          }
        }
      } else if (!getQuestionTitle(4, 'isPresent') && isHostUpdated) { // party host update
        let custReq = {
          outletId: bookingDetail.outletId,
          bookingId: bookingDetail.bookingId,
          itemId: bookingDetail.itemId,
          customerDetails: custDetails
        }
        const updateDetail = await Asf.user.updateBookingCustomerDetails(custReq);
        if (updateDetail.status === 200) {
          let updatedBooking = { ...bookingDetail, customerDetails: updateDetail.data.customerDetails };
          setIsHonorUpdated(false);
          setIsHostUpdated(false);
          handleBookingDetail(updatedBooking);
          dispatch(setBookingDetail(updatedBooking));
          dispatch(setCustomerDetails(updateDetail.data.customerDetails));
        }
      }
      setAnsLoading(false);
    } catch (err) {
      setAnsLoading(false);
      enqueueSnackbar(err && err.message, {
        anchorOrigin: {
          horizontal: "right",
          vertical: "top",
        },
        variant: "error",
      });
    }
  }

  const getQuestionTitle = (type, name) => {
    let ques = planQuestions && planQuestions.find((planQ) => planQ.type == type);
    let title, fieldName, answer, submissions;
    if (name === 'isPresent') {
      if (ques) {
        return true;
      } else {
        return false;
      }
    }
    if (ques) {
      title = ques.question;
      fieldName = ques.id;
      answer = ques.answer;
    } else if (type == 4) {
      title = 'Party Host';
      fieldName = 'bookingHost';
      answer = custDetails && custDetails.bookingHost ? custDetails.bookingHost : "";
      submissions = ques?.submissions;
    }
    if (name === 'title') {
      return title;
    } else if (name === 'name') {
      return fieldName;
    } else if (name === 'answer') {
      return answer;
    } else if (name === 'submissions') {
      return submissions;
    }
  }

  const handleCustomerDetails = async (name, e) => {
    let values1 = JSON.parse(JSON.stringify(custDetails));
    if (name === "bookingHost") {
      values1[name] = e.target.value;
      setIsHostUpdated(true);
    } else if (name === "guestHonorName") {
      values1.guestHonorName = e.target.value;
    } else if (name === "guestHonorAge") {
      values1.guestHonorAge = e.target.value;
    }
    setCustDetails(values1);
  };

  // Get question answer by ID (more reliable than by type)
  const getQuestionAnswer = (quesId: string, type: number) => {
    let ques = planQuestions && planQuestions.find((planQ) => planQ.id == quesId);
    let answer;
    if (type === 1) {
      answer = custDetails.guestHonorName;
    } else if (type === 2) {
      answer = custDetails.guestHonorAge;
    } else if (ques && ques.answer) {
      answer = ques.answer;
    } else {
      answer = "";
    }
    return answer;
  }

  // Helper to check if value is an array of objects
  const isArrayOfObjects = (value: any) => {
    return Array.isArray(value) && value.length > 0 && typeof value[0] === 'object' && value[0] !== null;
  };

  // Handle change for array of objects submission
  const handleArrayObjectSubmissionChange = (
    questionId: string,
    submissionId: string,
    arrayIndex: number,
    key: string,
    newValue: string
  ) => {
    let answers = JSON.parse(JSON.stringify(planQuestions));
    answers.forEach((ques: Question) => {
      if (ques.id === questionId && ques.submissions) {
        const submissionIndex = ques.submissions.findIndex(sub => sub.submissionId === submissionId || sub.submissionId === submissionId);
        if (submissionIndex !== -1 && Array.isArray(ques.submissions[submissionIndex].value)) {
          if (ques.submissions[submissionIndex].value[arrayIndex]) {
            ques.submissions[submissionIndex].value[arrayIndex][key] = newValue;
          }
        }
      }
    });
    dispatch(setPlanQuestions(answers));
  };

  // Common text field styling - removed border radius
  const textFieldStyle = {
    width: '100%'
  };

  return (
    <Box sx={{
      p: 2,
      mt: 2,
      bgcolor: 'background.default',
      borderRadius: 1,
      width: '100%',
      maxWidth: '100%'
    }}>
      <Typography
        color="textPrimary"
        variant="h6"
        sx={{
          mb: 3,
          fontWeight: 500,
          color: 'text.primary'
        }}
      >
        Questions & Answers
      </Typography>

      {/* Host field (special case) */}
      <Box
        sx={{
          p: 3,
          pl: 1,
          borderRadius: 1,
          bgcolor: 'background.paper',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          mb: 3,
          width: '100%',
          maxWidth: '100%'
        }}
      >
        <Grid container alignItems="center" spacing={2} sx={{ width: '100%', m: 0 }}>
          <Grid item xs={10}>
            <TextField
              fullWidth
              autoComplete="off"
              label={getQuestionTitle(4, 'title')}
              name={getQuestionTitle(4, 'name')}
              onChange={(e) => { getQuestionTitle(4, 'isPresent') ? handleQuesAnsChange(e) : handleCustomerDetails("bookingHost", e) }}
              value={getQuestionTitle(4, 'answer') || ""}
              variant="outlined"
            />
          </Grid>
          {/* Submissions section */}
          {getQuestionTitle(4, 'isPresent') && getQuestionTitle(4, 'submissions') && getQuestionTitle(4, 'submissions').length > 0 && (
            <Collapse in={expandedQuestions[getQuestionTitle(4, 'name')]} timeout="auto" unmountOnExit>
              <Box mt={3}>
                <Typography variant="subtitle2" gutterBottom sx={{ color: 'text.secondary', fontWeight: 500 }}>
                  Submissions
                </Typography>

                {hostQuestion?.submissions.map((submission, submissionIndex) => (
                  <Box
                    key={submission.submissionId || submissionIndex}
                    sx={{
                      mb: 2,
                      p: 2,
                      borderRadius: 1,
                      bgcolor: theme => theme.palette.mode === 'dark'
                        ? alpha(theme.palette.primary.dark, 0.1)
                        : alpha(theme.palette.primary.light, 0.1),
                      // border: '1px solid',
                      borderColor: theme => theme.palette.mode === 'dark'
                        ? alpha(theme.palette.primary.dark, 0.2)
                        : alpha(theme.palette.primary.light, 0.3),
                      boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                    }}
                  >
                    <Typography
                      variant="subtitle2"
                      sx={{
                        mb: 1.5,
                        color: 'text.primary',
                        fontWeight: 500
                      }}
                    >
                      Submission {submissionIndex + 1}
                    </Typography>

                    {isArrayOfObjects(submission.value) ? (
                      <Grid container spacing={2}>
                        {submission.value.map((item, itemIndex) => (
                          <Grid item xs={12} key={itemIndex}>
                            <Box sx={{ mb: 2 }}>
                              <Grid container spacing={2}>
                                {Object.entries(item).map(([key, val]) => (
                                  <Grid item xs={12} sm={6} key={key}>
                                    <TextField
                                      fullWidth
                                      label={key}
                                      size="medium"
                                      value={val || ""}
                                      onChange={(e) => handleArrayObjectSubmissionChange(
                                        hostQuestion?.id,
                                        submission.submissionId,
                                        itemIndex,
                                        key,
                                        e.target.value
                                      )}
                                      variant="outlined"
                                      sx={textFieldStyle}
                                    />
                                  </Grid>
                                ))}
                              </Grid>
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                    ) : (
                      <TextField
                        fullWidth
                        size="medium"
                        value={submission.value || ""}
                        onChange={(e) => handleSubmissionChange(
                          hostQuestion?.id,
                          submission.submissionId,
                          e.target.value
                        )}
                        variant="outlined"
                        sx={textFieldStyle}
                      />
                    )}
                  </Box>
                ))}
              </Box>
            </Collapse>
          )}
          <Grid item xs={2}>
            {/* Empty space to maintain alignment */}
          </Grid>
        </Grid>
      </Box>

      {/* Questions with submissions */}
      {filteredQuestions && filteredQuestions.length ? (
        <Grid container spacing={3}>
          {filteredQuestions.map((ques) => (
            <Grid item key={ques.id} xs={12}>
              <Box
                sx={{
                  p: 3,
                  borderRadius: 1,
                  bgcolor: 'background.paper',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  mb: 1
                }}
              >
                <Grid container alignItems="center" spacing={2}>
                  <Grid item xs={10}>
                    <TextField
                      fullWidth
                      autoComplete="off"
                      label={ques.question}
                      name={ques.id}
                      onChange={(e) => { getQuestionTitle(ques.type, 'isPresent') ? handleQuesAnsChange(e) : handleCustomerDetails(ques.type === 1 ? "guestHonorName" : "guestHonorAge", e) }}
                      value={getQuestionAnswer(ques.id, ques.type) || ""}
                      variant="outlined"
                      sx={textFieldStyle}
                    />
                  </Grid>
                  <Grid item xs={2}>
                    {ques.placement == 4 && ques.submissions && ques.submissions.length > 0 ? (
                      <Button
                        variant="text"
                        size="medium"
                        onClick={() => toggleExpand(ques.id)}
                        startIcon={expandedQuestions[ques.id] ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        sx={{
                          textTransform: 'none',
                          color: 'primary.main',
                          '&:hover': {
                            backgroundColor: alpha('#1976d2', 0.08)
                          }
                        }}
                      >
                        {expandedQuestions[ques.id] ? 'Hide' : 'View'} {ques.submissions.length} {ques.submissions.length === 1 ? 'Submission' : 'Submissions'}
                      </Button>
                    ) : null}
                  </Grid>
                </Grid>

                {/* Submissions section */}
                {ques.submissions && ques.submissions.length > 0 && (
                  <Collapse in={expandedQuestions[ques.id]} timeout="auto" unmountOnExit>
                    <Box mt={3}>
                      <Typography variant="subtitle2" gutterBottom sx={{ color: 'text.secondary', fontWeight: 500 }}>
                        Submissions
                      </Typography>

                      {ques.submissions.map((submission, submissionIndex) => (
                        <Box
                          key={submission.submissionId || submissionIndex}
                          sx={{
                            mb: 2,
                            p: 2,
                            borderRadius: 1,
                            bgcolor: theme => theme.palette.mode === 'dark'
                              ? alpha(theme.palette.primary.dark, 0.1)
                              : alpha(theme.palette.primary.light, 0.1),
                            // border: '1px solid',
                            borderColor: theme => theme.palette.mode === 'dark'
                              ? alpha(theme.palette.primary.dark, 0.2)
                              : alpha(theme.palette.primary.light, 0.3),
                            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                          }}
                        >
                          <Typography
                            variant="subtitle2"
                            sx={{
                              mb: 1.5,
                              color: 'text.primary',
                              fontWeight: 500
                            }}
                          >
                            Submission {submissionIndex + 1}
                          </Typography>

                          {isArrayOfObjects(submission.value) ? (
                            <Grid container spacing={2}>
                              {submission.value.map((item, itemIndex) => (
                                <Grid item xs={12} key={itemIndex}>
                                  <Box sx={{ mb: 2 }}>
                                    <Grid container spacing={2}>
                                      {Object.entries(item).map(([key, val]) => (
                                        <Grid item xs={12} sm={6} key={key}>
                                          <TextField
                                            fullWidth
                                            label={key}
                                            size="medium"
                                            value={val || ""}
                                            onChange={(e) => handleArrayObjectSubmissionChange(
                                              ques.id,
                                              submission.submissionId,
                                              itemIndex,
                                              key,
                                              e.target.value
                                            )}
                                            variant="outlined"
                                            sx={textFieldStyle}
                                          />
                                        </Grid>
                                      ))}
                                    </Grid>
                                  </Box>
                                </Grid>
                              ))}
                            </Grid>
                          ) : (
                            <TextField
                              fullWidth
                              size="medium"
                              value={submission.value || ""}
                              onChange={(e) => handleSubmissionChange(
                                ques.id,
                                submission.submissionId,
                                e.target.value
                              )}
                              variant="outlined"
                              sx={textFieldStyle}
                            />
                          )}
                        </Box>
                      ))}
                    </Box>
                  </Collapse>
                )}
              </Box>
            </Grid>
          ))}
        </Grid>
      ) : null}

      <LoadingButton
        sx={{
          mt: 2,
          textTransform: 'none',
          borderRadius: 1
        }}
        variant="contained"
        color="primary"
        onClick={handleSaveAnswers}
        pending={ansLoading}
      >
        Save Answers
      </LoadingButton>
    </Box>
  );
};

export default Answers;
