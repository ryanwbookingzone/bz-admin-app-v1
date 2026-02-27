import { Accordion, AccordionSummary, Grid, TextField } from "@material-ui/core";
import { FC, useEffect, useState } from "react";
import { formatPhoneNumber } from "./bookingUtils";
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import { setPlanQuestions, setQuesExpanded } from "src/slices/calendar";
import { useDispatch, useSelector } from 'src/store';

interface CustomerDetailProps {
  customerDetails: any;
  handleChange: (value) => void;
  setFieldValue: (name, val) => void;
  updateCustomerDetails: (val) => void;
  outletId?: any;
  planDetail?: any;
  planQuestions?: any;
};

const CustomerDetailSection: FC<CustomerDetailProps> = (props: CustomerDetailProps) => {
  const { customerDetails, handleChange, setFieldValue, updateCustomerDetails, outletId, planDetail, planQuestions } = props;
  const { quesExpanded } = useSelector((state) => state.calendar);
  // const [expanded, setExpanded] = useState<boolean>(false);
  const dispatch = useDispatch();

  // useEffect(() => {
  //   if (planDetail && planDetail.questions && planDetail.questions.details && (!planQuestions || !planQuestions.length)) {
  //     dispatch(setPlanQuestions(planDetail.questions.details));
  //   }
  // },[planDetail])

  const handlePhoneNum = (e, setFieldValue) => {
    let values1 = customerDetails;
    values1.phone = formatPhoneNumber(e.target.value);
    updateCustomerDetails(values1);
    setFieldValue("phone", values1.phone);
  };

  const handleCustomerDetails = (name, e, handleChange) => {
    let values1 = customerDetails;
    if (name === "name") {
      values1.name = e.target.value;
    } else if (name === "guestHonorName" || name === "guestHonorAge" || name === "bookingHost") {
      values1[name] = e.target.value;
    } else {
      values1.email = e.target.value;
    }
    updateCustomerDetails(values1);
    handleChange(e);
    if (name === "guestHonorName" || name === "guestHonorAge" || name === "bookingHost") {
      dispatch(setQuesExpanded(false));
    }
  };

  const handleAccordionChange = () => (event: React.SyntheticEvent, isExpanded: boolean) => {
    dispatch(setQuesExpanded(isExpanded));
  };

  const handleQuesAnsChange = (e: any, name?: string) => {
    let answers = JSON.parse(JSON.stringify(planQuestions));
    answers.forEach((ques: any) => {
      if (ques.id === e.target.name) {
        ques.answer = e.target.value;
      }
    })
    dispatch(setPlanQuestions(answers));
    // update customer details
    if (name === "guestHonorName" || name === "guestHonorAge") {
      handleCustomerDetails(name, e, handleChange);
    }
  }

  const getQuestionTitle = (type, name) => {
    let ques = planQuestions && planQuestions.find((planQ) => planQ.type == type);
    let title, fieldName, answer;
    if (name === 'isPresent') {
      if (ques) {
        return true;
      } else {
        return false;
      }
    }
    if (ques) {
      if (type == 1) {
        title = ques.question;
        fieldName = ques.id;
        answer = customerDetails.guestHonorName !== undefined ? customerDetails.guestHonorName : ques.answer;
      } else if (type == 2) {
        title = ques.question;
        fieldName = ques.id;
        answer = customerDetails.guestHonorAge !== undefined ? customerDetails.guestHonorAge : ques.answer;
      } else {
        title = ques.question;
        fieldName = ques.id;
        answer = ques.answer;
      }
    } else if (type == 1) {
      title = 'Guest Honor Name';
      fieldName = 'guestHonorName';
      answer = customerDetails.guestHonorName ? customerDetails.guestHonorName : "";
    } else if (type == 2) {
      title = 'Guest Honor Age or DOB';
      fieldName = 'guestHonorName';
      answer = customerDetails.guestHonorAge ? customerDetails.guestHonorAge : "";
    } else if (type == 4) {
      title = 'Party Host';
      fieldName = 'bookingHost';
      answer = customerDetails.bookingHost ? customerDetails.bookingHost : "";
    }
    if (name === 'title') {
      return title;
    } else if (name === 'name') {
      return fieldName;
    } else if (name === 'answer') {
      return answer;
    }
  }

  return (
    <Grid
      container
      spacing={1}
      sx={{ mb: 2, pr: 2 }}
    >
      {/* Party Host field */}
      <Grid
        item
        md={12}
        sm={12}
        sx={{ mb: 1 }}
      >
        <TextField
          fullWidth
          autoComplete="off"
          label={"Party Host"}
          name={getQuestionTitle(4, 'name')}
          onChange={(e) => { getQuestionTitle(4, 'isPresent') ? handleQuesAnsChange(e) : handleCustomerDetails("bookingHost", e, handleChange) }}
          value={getQuestionTitle(4, 'answer') || ""}
          variant="standard"
        />
      </Grid>

      {/* Admin Host field */}
      {getQuestionTitle(8, 'isPresent') && planQuestions?.find(q => q.placement === 3 && q.type === 8) && (
        <Grid
          item
          md={12}
          sm={12}
          sx={{ mb: 1 }}
        >
          <TextField
            fullWidth
            autoComplete="off"
            label={getQuestionTitle(8, 'title')}
            name={getQuestionTitle(8, 'name')}
            onChange={(e) => { getQuestionTitle(8, 'isPresent') ? handleQuesAnsChange(e) : handleCustomerDetails("adminHost", e, handleChange) }}
            value={getQuestionTitle(8, 'answer') || ""}
            variant="standard"
          />
        </Grid>
      )}

      <Accordion expanded={quesExpanded} onChange={handleAccordionChange()}>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
        >
          <Grid
            item
            md={6}
            sm={6}
          >
            <TextField
              fullWidth
              autoComplete="off"
              label={getQuestionTitle(1, 'title')}
              name={getQuestionTitle(1, 'name')}
              onChange={(e) => { getQuestionTitle(1, 'isPresent') ? handleQuesAnsChange(e, "guestHonorName") : handleCustomerDetails("guestHonorName", e, handleChange) }}
              value={getQuestionTitle(1, 'answer') || ""}
              variant="standard"
            />
          </Grid>
          <Grid
            item
            md={6}
            sm={6}
          >
            <TextField
              fullWidth
              autoComplete="off"
              label={getQuestionTitle(2, 'title')}
              name={getQuestionTitle(2, 'name')}
              // type="number"
              onChange={(e) => { getQuestionTitle(2, 'isPresent') ? handleQuesAnsChange(e, "guestHonorAge") : handleCustomerDetails("guestHonorAge", e, handleChange) }}
              value={getQuestionTitle(2, 'answer') || ""}
              variant="standard"
            />
          </Grid>
        </AccordionSummary>
        <>{planDetail && planQuestions && planQuestions.map((ques) => <Grid
          item
          md={12}
          sm={12}
        >
          {ques.type !== 1 && ques.type !== 2 && ques.type !== 4 ? <TextField
            fullWidth
            autoComplete="off"
            label={ques.question}
            name={ques.id}
            // type="number"
            onChange={(e) => { handleQuesAnsChange(e) }}
            value={ques.answer || ""}
            variant="standard"
          /> : null}
        </Grid>)}
          <Grid
            item
            md={12}
            sm={12}
          >
            Close the questions to see booking details
          </Grid>
        </>
      </Accordion>

      <Grid
        item
        md={6}
        sm={6}
      >
        <TextField
          fullWidth
          autoComplete="off"
          label="Customer Name"
          name="name"
          onChange={(e) => { handleCustomerDetails("name", e, handleChange) }}
          value={customerDetails.name}
          variant="standard"
        />
      </Grid>
      <Grid
        item
        md={6}
        sm={6}
      >
        <TextField
          fullWidth
          autoComplete="off"
          label="Contact Number"
          name="phone"
          onChange={(e) => handlePhoneNum(e, setFieldValue)}
          value={customerDetails.phone ? customerDetails.phone : ''}
          variant="standard"
        />
      </Grid>
      <Grid
        item
        md={12}
        sm={12}
        sx={{ mt: 1 }}
      >
        <TextField
          fullWidth
          variant="standard"
          autoComplete="off"
          label="Email ID"
          name="email"
          onChange={(e) => { handleCustomerDetails("email", e, handleChange) }}
          value={customerDetails.email}
        />
      </Grid>
    </Grid>
  );
}

export default CustomerDetailSection;