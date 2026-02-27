import { useState } from 'react';
import type { FC } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Typography
} from '@material-ui/core';
import StarIcon from '@material-ui/icons/Star';
import ProjectDetailsForm from './ProjectDetailsForm';
import ProjectOwnerForm from './ProjectOwnerForm';

const ProjectCreateWizard: FC = (props) => {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [completed] = useState<boolean>(false);

  const handleNext = (): void => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = (): void => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  return (
    <div {...props}>
      {
        !completed
          ? (
            <>
              {activeStep === 0 && (
                <ProjectOwnerForm onNext={handleNext} />
              )}
              {activeStep === 1 && (
                <ProjectDetailsForm
                  onBack={handleBack}
                  onNext={handleNext}
                />
              )}
            </>
          )
          : (
            <Card>
              <CardContent>
                <Box
                  sx={{
                    maxWidth: 450,
                    mx: 'auto'
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center'
                    }}
                  >
                    <Avatar
                      sx={{
                        backgroundColor: 'primary.main',
                        color: 'primary.contrastText'
                      }}
                    >
                      <StarIcon fontSize="small" />
                    </Avatar>
                  </Box>
                  <Box sx={{ mt: 2 }}>
                    <Typography
                      align="center"
                      color="textPrimary"
                      variant="h3"
                    >
                      You are all done!
                    </Typography>
                  </Box>
                  <Box sx={{ mt: 2 }}>
                    <Typography
                      align="center"
                      color="textSecondary"
                      variant="subtitle1"
                    >
                      Donec ut augue sed nisi ullamcorper posuere
                      sit amet eu mauris. Ut eget mauris scelerisque.
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                      mt: 2
                    }}
                  >
                    <Button
                      color="primary"
                      component={RouterLink}
                      to="/dashboard/projects/1"
                      variant="contained"
                    >
                      View project
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          )
      }
    </div>
  );
};

export default ProjectCreateWizard;
