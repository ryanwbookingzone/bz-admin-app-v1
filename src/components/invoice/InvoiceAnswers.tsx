import React, { FC, useEffect, useState } from "react";
import { Typography, Grid, Box } from "@material-ui/core";

interface Submission {
  submissionId: string;
  value: any;
  timestamp?: number;
}

interface Question {
  id: string;
  question: string;
  type: number;
  answer?: string;
  submissions?: Submission[];
  jotformKey?: string;
  placement?: number;
  jotFormAnsUpdate?: boolean;
  showinPWA?: boolean;
}

interface InvoiceAnswersProps {
  planQuestions: Question[];
  invoice: any;
}

const InvoiceAnswers: FC<InvoiceAnswersProps> = (props) => {
  const { planQuestions, invoice } = props;
  const [hostQuestion, setHostQuestion] = useState<Question | null>(null);

  useEffect(() => {
    setHostQuestion(planQuestions.find((ques) => ques.type === 4));
  }, [planQuestions]);

  // Helper to check if value is an array of objects
  const isArrayOfObjects = (value: any) => {
    return Array.isArray(value) && value.length > 0 && typeof value[0] === 'object' && value[0] !== null;
  };

  // Format submission value for display
  const formatSubmissionValue = (value: any): string => {
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      return Object.entries(value)
        .map(([key, val]) => `${key}: ${val}`)
        .join(", ");
    }
    return String(value);
  };

  // Get the title for the booking host
  const getBookingHostTitle = () => {
    if (planQuestions && planQuestions.length) {
      const bookingHostIndex = planQuestions.findIndex((item: any) => item.type === 4);
      if (bookingHostIndex !== -1) {
        return planQuestions[bookingHostIndex].question || "Party Host";
      }
    }
    return "Party Host";
  };

  return (
    <Box style={{ marginTop: 32 }}>
      <Typography variant="h6" gutterBottom>
        Questions
      </Typography>
      {/* Questions and Answers in a 3-column grid */}
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3} key={'partyhost'}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              mb: 2,
              p: 1,
              borderRadius: 1,
              bgcolor: 'background.paper',
              boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                mb: 1,
                fontWeight: 600,
                color: 'text.primary'
              }}
            >
              {getBookingHostTitle()}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary'
              }}
            >
              {invoice.customerDetails?.bookingHost || '-'}
            </Typography>
            
            
                {/* Add submissions display */}
                {hostQuestion?.submissions && hostQuestion?.submissions.length > 0 && (
                  <Box mt={1}>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        mb: 0.5,
                        fontWeight: 600,
                        color: 'text.primary',
                        fontSize: '0.75rem'
                      }}
                    >
                      Submissions:
                    </Typography>
                    
                    {hostQuestion?.submissions.map((submission: any, submissionIndex: number) => (
                      <Box key={submission.submissionId || submissionIndex} mb={1}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: 'text.secondary'
                          }}
                        >
                          Submission {submissionIndex + 1}:
                        </Typography>
                        
                        {isArrayOfObjects(submission.value) ? (
                          // Handle array of objects (like child names and birthdates)
                          submission.value.map((valueItem: any, valueItemIndex: number) => {
                            const formattedItem = Object.entries(valueItem)
                              .map(([key, val]) => `${key}: ${val}`)
                              .join(", ");
                              
                            return (
                              <Typography 
                                key={valueItemIndex}
                                variant="body2" 
                                sx={{ 
                                  fontSize: '0.75rem',
                                  color: 'text.secondary',
                                  ml: 1,
                                  mb: 0.5
                                }}
                              >
                                {valueItemIndex + 1}. {formattedItem}
                              </Typography>
                            );
                          })
                        ) : (
                          // Handle simple values
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontSize: '0.75rem',
                              color: 'text.secondary',
                              ml: 1
                            }}
                          >
                            {formatSubmissionValue(submission.value)}
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
          </Box>
        </Grid>
        {planQuestions.map((item: any) => (
          (item.type !== 1 && item.type !== 2 && item.type !== 4) && (
            <Grid item xs={12} sm={6} md={3} key={item.id}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                  mb: 2,
                  p: 1,
                  borderRadius: 1,
                  bgcolor: 'background.paper',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    mb: 1,
                    fontWeight: 600,
                    color: 'text.primary'
                  }}
                >
                  {item.question}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary'
                  }}
                >
                  {item.answer || 'NA'}
                </Typography>
                
                {/* Add submissions display */}
                {item.placement == 4 && item.submissions && item.submissions.length > 0 && (
                  <Box mt={1}>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        mb: 0.5,
                        fontWeight: 600,
                        color: 'text.primary',
                        fontSize: '0.75rem'
                      }}
                    >
                      Submissions:
                    </Typography>
                    
                    {item.submissions.map((submission: any, submissionIndex: number) => (
                      <Box key={submission.submissionId || submissionIndex} mb={1}>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: 'text.secondary'
                          }}
                        >
                          Submission {submissionIndex + 1}:
                        </Typography>
                        
                        {isArrayOfObjects(submission.value) ? (
                          // Handle array of objects (like child names and birthdates)
                          submission.value.map((valueItem: any, valueItemIndex: number) => {
                            const formattedItem = Object.entries(valueItem)
                              .map(([key, val]) => `${key}: ${val}`)
                              .join(", ");
                              
                            return (
                              <Typography 
                                key={valueItemIndex}
                                variant="body2" 
                                sx={{ 
                                  fontSize: '0.75rem',
                                  color: 'text.secondary',
                                  ml: 1,
                                  mb: 0.5
                                }}
                              >
                                {valueItemIndex + 1}. {formattedItem}
                              </Typography>
                            );
                          })
                        ) : (
                          // Handle simple values
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              fontSize: '0.75rem',
                              color: 'text.secondary',
                              ml: 1
                            }}
                          >
                            {formatSubmissionValue(submission.value)}
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
              </Box>
            </Grid>
          )
        ))}
      </Grid>
    </Box>
  );
};

export default InvoiceAnswers; 