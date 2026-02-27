import React, { useState, useEffect } from 'react';
import type { FC, ChangeEvent } from 'react';
import {
  Grid,
  Typography,
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import ColorPicker from 'material-ui-color-picker';

interface ThemeSettingProps {
    handleChange: any;
    handleBlur: any;
    values: any;
    errors?: any;
    touched?: any;
}

const themeColors = [
    {key: 'primary', label: 'Primary'},
    {key: 'textPrimary', label: 'Primary text'},
    {key: 'textSecondary', label: 'Secondary text'},
    {key: 'bgPrimary', label: 'Primary background'},
    {key: 'bgSecondary', label: 'Secondary background'},
    {key: 'bgTertiary', label: 'Tertiary background'},
    {key: 'bgNav', label: 'Navbar background'},
    {key: 'navText', label: 'Navbar text'},
    {key: 'errorText', label: 'Error text'},
    {key: 'btnBorder', label: 'Button Border'},
    {key: 'btnColor', label: 'Active button text'},
    // {key: 'btnActiveBg', label: 'Active button background'},
    {key: 'iconPrimary', label: 'Primary icon'},
    {key: 'iconSecondary', label: 'Secondary icon'},
    {key: 'catBorder', label: 'Category border'},
    {key: 'divider', label: 'Divider'},
    {key: 'flipAccordionIcon', label: 'Flip accordion icon'}
]

const ThemeSetting: FC<ThemeSettingProps> = (props) => {
  const { t } = useTranslation();
  const {handleBlur, handleChange, values, errors, touched} = props;
  const [currentTab, setCurrentTab] = useState<string>('service');
  const handleTabsChange = (event: ChangeEvent<{}>, value: string): void => {
    setCurrentTab(value);
    localStorage.setItem('currentTab', value);
  };

  useEffect(() => {
    const tab = localStorage.getItem('currentTab');
    if (tab) {
      setCurrentTab(tab);
    } else {
      setCurrentTab('service');
    }
  }, []);

  return (
    <>
       <Typography
            color="textSecondary"
            sx={{
            mb: 1,
            mt: 1
            }}
            variant="subtitle2"
        >
            {t('themeSetting')}
        </Typography>
        <Grid
            container
            spacing={2}
            sx={{marginBottom: '200px'}}
        >
            {themeColors.map((theme) => <Grid
                item
                md={4}
                >
                    <ColorPicker
                      fullWidth
                      label={theme.label}
                      name={`theme.${theme.key}`}
                      onBlur={handleBlur}
                      onChange={(color) => {
                          handleChange({
                          target: {
                              name: `theme.${theme.key}`,
                              value: color
                          }
                          })
                      }}
                      // defaultValue={values.theme[theme.key]}
                      value={values.theme && values.theme[theme.key]}
                      inputProps={{ value: values.theme && values.theme[theme.key] }}
                      InputLabelProps={{ shrink: true }}  
                      variant="outlined"
                      autoComplete="off"
                      error={values.theme && !values.theme[theme.key] ? true : Boolean(touched && touched.theme && touched.theme[theme.key] && errors.theme && errors.theme[theme.key])}
                      helperText={values.theme && !values.theme[theme.key] ? 'Required' : touched && touched.theme && touched.theme[theme.key] && errors.theme && errors.theme[theme.key]}
                    />
                </Grid>
            )}
        </Grid>
    </>
  );
};

export default ThemeSetting;
