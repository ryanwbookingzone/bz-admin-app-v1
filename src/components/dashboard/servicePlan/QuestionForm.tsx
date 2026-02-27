import { Grid, FormControlLabel, Checkbox, TextField, Typography, Box, Button, IconButton } from '@material-ui/core';
import React, { useState, useEffect, FC } from 'react';
import PlusIcon from '../../../icons/Plus';
import { questionItemJson } from 'src/utils/InitialValues';
import TrashIcon from '../../../icons/Trash';
import { questionPlacementOptions, befQuestionTypeOptions, aftQuestionTypeOptions, adminQuestionTypeOptions } from 'src/utils/SelectOptions';
import { v4 as uuidv4 } from 'uuid';
import { setBuyNowUpdate } from 'src/slices/serviceItem';
import { useDispatch, useSelector } from 'src/store';

interface QuestionFormProps {
  values: any;
  handleInitailValues: any;
  handleChange: any;
  handleBlur: any;
  touched: any;
  errors: any;
  questions: any;
}

const QuestionForm: FC<QuestionFormProps> = (props: QuestionFormProps) => {
  const { values, questions, handleChange, handleInitailValues, handleBlur, touched, errors } = props;
  const dispatch = useDispatch();
  const [questionsList, setQuestionsList] = useState<any>([]);
  const { isEdit, buyNowUpdate } = useSelector((state) => state.serviceItem);

  useEffect(() => {
    setQuestionsList(questions);
  }, [questions]);

  const handlePlanChange = (e?: any) => {
    if (e) {
      handleChange(e);
    }
    if (isEdit && values.newSchedule && !buyNowUpdate) {
      dispatch(setBuyNowUpdate(true));
    }
  };

  const handleAdd = () => {
    const tempGC = JSON.parse(JSON.stringify(questionsList));
    let uuid = uuidv4();
    let uniqueId = `bz-${uuid}`;
    tempGC.push({ ...questionItemJson, id: uniqueId });
    setQuestionsList(tempGC);
    const iniValues = JSON.parse(JSON.stringify(values));
    iniValues.questions.details.push({ ...questionItemJson, id: uniqueId });
    handleInitailValues(iniValues);
  };

  const handleDelete = (itemIndex: number) => {
    const tempGC = JSON.parse(JSON.stringify(questionsList));
    tempGC.splice(itemIndex, 1);
    setQuestionsList(tempGC);
    const iniValues = JSON.parse(JSON.stringify(values));
    iniValues.questions.details.splice(itemIndex, 1);
    handleInitailValues(iniValues);
    handlePlanChange();
  };

  return (
    <>
      <Box>
        <Typography
          color="textSecondary"
          sx={{
            my: 2
          }}
          variant="subtitle2"
        >
          Questions
        </Typography>
        {questions && questions.map((qItem, j) => (
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid
              item
              md={2}>
              <FormControlLabel
                control={(
                  <Checkbox
                    onChange={(e) => handlePlanChange(e)}
                    name={`questions.details.${j}.showinPWA`}
                    color="primary"
                    checked={qItem.showinPWA}
                    value={qItem.showinPWA}
                  />
                )}
                label="Show in PWA"
              />
            </Grid>
            <Grid
              item
              md={2}
            >
              <TextField
                fullWidth
                label="Placement"
                name={`questions.details.${j}.placement`}
                onChange={(e) => handlePlanChange(e)}
                onBlur={handleBlur}
                error={(touched.questions && errors.questions && touched.questions.details && errors.questions.details && touched.questions.details[j] && errors.questions.details[j]) ? (Boolean(touched.questions.details[j].placement && errors.questions.details[j].placement)) : null}
                helperText={(touched.questions && errors.questions && touched.questions.details && errors.questions.details && touched.questions.details[j] && errors.questions.details[j]) ? (touched.questions.details[j].placement && errors.questions.details[j].placement) : null}
                value={qItem.placement || ' '}
                variant="outlined"
                select
                SelectProps={{ native: true }}
              >
                <option
                  key={0}
                  value={0}
                >
                  Select
                </option>
                {questionPlacementOptions.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                    disabled={status.value == 2 && (qItem.type == 5 || qItem.type == 6 || qItem.type == 7)}
                  >
                    {status.label}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid
              item
              md={2}
            >
              <TextField
                fullWidth
                label="Type"
                name={`questions.details.${j}.type`}
                onChange={(e) => handlePlanChange(e)}
                onBlur={handleBlur}
                error={(touched.questions && errors.questions && touched.questions.details && errors.questions.details && touched.questions.details[j] && errors.questions.details[j]) ? (Boolean(touched.questions.details[j].type && errors.questions.details[j].type)) : null}
                helperText={(touched.questions && errors.questions && touched.questions.details && errors.questions.details && touched.questions.details[j] && errors.questions.details[j]) ? (touched.questions.details[j].type && errors.questions.details[j].type) : null}
                value={qItem.type || ' '}
                variant="outlined"
                select
                SelectProps={{ native: true }}
              >
                <option
                  key={0}
                  value={0}
                >
                  Select
                </option>
                {qItem.placement == 2 || qItem.placement == 4 ? aftQuestionTypeOptions.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                    disabled={(status.value !== 3) && questionsList && questionsList.findIndex((ques) => ques.type == status.value) !== -1}
                  >
                    {status.label}
                  </option>
                )) : qItem.placement == 3 ? adminQuestionTypeOptions.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                  // disabled={questionsList && questionsList.findIndex((ques) => ques.type == status.value && ques.placement == 3) !== -1}
                  >
                    {status.label}
                  </option>
                )) : befQuestionTypeOptions.map((status) => (
                  <option
                    key={status.value}
                    value={status.value}
                    disabled={(status.value !== 3) && questionsList && questionsList.findIndex((ques) => ques.type == status.value) !== -1}
                  >
                    {status.label}
                  </option>
                ))}
              </TextField>
            </Grid>
            <Grid
              item
              md={2}
            >
              <TextField
                fullWidth
                label="Question"
                name={`questions.details.${j}.question`}
                onChange={(e) => handlePlanChange(e)}
                onBlur={handleBlur}
                error={(touched.questions && errors.questions && touched.questions.details && errors.questions.details && touched.questions.details[j] && errors.questions.details[j]) ? (Boolean(touched.questions.details[j].question && errors.questions.details[j].question)) : null}
                helperText={(touched.questions && errors.questions && touched.questions.details && errors.questions.details && touched.questions.details[j] && errors.questions.details[j]) ? (touched.questions.details[j].question && errors.questions.details[j].question) : null}
                value={qItem.question}
                variant="outlined"
              />
            </Grid>
            {qItem.placement == 4 ? <Grid
               item
               md={2}
             >
               <TextField
                fullWidth
                label="Jot form key"
                name={`questions.details.${j}.jotformKey`}
                onChange={(e) => handlePlanChange(e)}
                onBlur={handleBlur}
                // error={(touched.questions && errors.questions && touched.questions.details && errors.questions.details && touched.questions.details[j] && errors.questions.details[j]) ? (Boolean(touched.questions.details[j].question && errors.questions.details[j].question)) : null}
                // helperText={(touched.questions && errors.questions && touched.questions.details && errors.questions.details && touched.questions.details[j] && errors.questions.details[j]) ? (touched.questions.details[j].question && errors.questions.details[j].question) : null}
                value={qItem.jotformKey}
                variant="outlined"
              />
            </Grid> : <>{questions.findIndex((qd) => qd.placement == 4) != -1 ? <Grid
               item
               md={2}
             ></Grid> : null}</>}
            {j === 0 ? (
              <Grid
                item
                md
                style={{
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <Button
                  color="primary"
                  size="small"
                  startIcon={<PlusIcon />}
                  variant="contained"
                  type="button"
                  onClick={() => handleAdd()}
                // sx={{
                //   mt: 2,
                //   ml: 2
                // }}
                >
                  Add Question
                </Button>
              </Grid>
            ) : null}
            {j !== 0 ? (
              <Grid
                item
                md
              >
                <IconButton
                  onClick={() => handleDelete(j)}
                  color="secondary"
                  sx={{
                    mt: 2,
                    py: 0
                  }}
                >
                  <TrashIcon fontSize="medium" />
                </IconButton>
              </Grid>
            ) : null}
          </Grid>
        ))}
      </Box>
    </>
  )

};

export default QuestionForm;