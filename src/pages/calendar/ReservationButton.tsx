import { Button, Chip } from "@material-ui/core";

export const reserButton = (i: number, currentIndex: number, text, handleClick) => {
  <Button
    sx={{ mt: '4px', mr: 2 }}
    onClick={() => { handleClick() }}
    variant={i === currentIndex ? 'contained' : 'outlined'}
    color="primary"
    style={{ borderRadius: '6px', fontSize: '15.5px', height: '58px', fontWeight: 'normal' }}
    type="button"
  >
    {text}
  </ Button>
};