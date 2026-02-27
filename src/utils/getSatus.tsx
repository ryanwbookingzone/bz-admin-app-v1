
import Label from 'src/components/Label';

export const getStatus = (status: any): JSX.Element => {
  const label = {
    successful: {
      text: 'successful',
      color: 'success'
    },
    confirmed: {
      text: 'confirmed',
      color: 'success'
    },
    cancelled: {
      text: 'cancelled',
      color: 'error'
    },
    pending: {
      text: 'pending',
      color: 'warning'
    },
    failed: {
      text: 'failed',
      color: 'error'
    },
    wait: {
      text: 'waitlist',
      color: 'warning'
    },
    initiated: {
      text: 'initiated',
      color: 'warning'
    },
    inprogress: {
      text: 'In Progress',
      color: 'success'
    },
    done: {
      text: 'Done',
      color: 'success'
    },
    holding: {
      text: 'holding',
      color: 'warning'
    }
  };
  if (!status) {
    status = 'pending';
  }

  const { text, color }: any = label[status];

  return (
    <Label color={color}>
      {text}
    </Label>
  );
};