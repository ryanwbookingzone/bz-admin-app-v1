import { Box, Avatar } from "@material-ui/core"

export const getImage = (product) => {
  return (
    <Box
      sx={{
        alignItems: 'center',
        mr: 1,
        backgroundColor: 'white',
        display: 'inline-block',
        height: 62,
        justifyContent: 'center',
        overflow: 'hidden',
        width: 48,
        '& img': {
          height: 'auto',
          width: '100%'
        }
      }}
      boxShadow={2}
      borderRadius="2px"
    >
      <Avatar
        variant="square"
        sx={{ width: '48px', height: '62px', backgroundColor: 'white' }}
      >
        <img
          src={product.planImageUrl}
          alt="Plan"
        />
      </Avatar>
    </Box>
  )
}