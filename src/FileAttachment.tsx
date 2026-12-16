import React, { useRef } from 'react'
import { useTheme } from '@mui/material/styles'
import { Typography, Avatar, IconButton, Box } from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import PlayCircleOutlinedIcon from '@mui/icons-material/PlayCircleOutlined'
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined'
import { FileAttachmentProps } from './index.types'

function FileAttachment(props: FileAttachmentProps) {
  const {
    size,
    file,
    index,
    disabled,
    layout = 'list',
    removeFileLabel,
    handleRemoveFile
  } = props

  const theme = useTheme()

  const avatarRef = useRef<HTMLDivElement | null>(null)

  // eslint-disable-next-line react/display-name
  let DefaultIcon: React.FC = () => (
    <InsertDriveFileOutlinedIcon color="primary" fontSize="large" />
  )

  // Set icon for compressed files
  if (/\.(g?zip|tar|gz|rar)$/i.test(file.name)) {
    // eslint-disable-next-line react/display-name
    DefaultIcon = () => <ArchiveOutlinedIcon color="primary" fontSize="large" />
  }

  // Set icon for media files
  if (/\.(mp.|midi|mkv|avi)$/i.test(file.name)) {
    // eslint-disable-next-line react/display-name
    DefaultIcon = () => (
      <PlayCircleOutlinedIcon color="primary" fontSize="large" />
    )
  }

  const extension = file?.extension ? file.extension.toLowerCase() : ''

  if (layout === 'cards') {
    return (
      <Box
        data-layout="cards"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 0.75,
          minWidth: 0,
          height: '100%',
          p: 1,
          border: `1px solid ${theme.palette.divider}`,
          borderRadius: 1,
          backgroundColor: theme.palette.background.paper
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1
          }}
        >
          <Avatar
            alt=""
            src={file.path}
            ref={avatarRef}
            variant="rounded"
            sx={{
              width: 40,
              height: 40,
              display: 'flex',
              background: 'transparent'
            }}
          >
            <DefaultIcon />
          </Avatar>
          <IconButton
            size="small"
            disabled={disabled}
            aria-label={removeFileLabel}
            title={removeFileLabel}
            onClick={(event): void => handleRemoveFile(event, index)}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Typography
          variant="body2"
          title={file.name}
          sx={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            overflowWrap: 'anywhere'
          }}
        >
          {file.name}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          <b>{size}</b>
          {extension ? (
            <>
              {' '}
              | <b>{extension}</b>
            </>
          ) : null}
        </Typography>
      </Box>
    )
  }

  return (
    <>
      <Box
        data-layout="list"
        sx={{
          mb: 0,
          display: 'flex',
          alignItems: 'center',
          '&:nth-of-type(even)': {
            backgroundColor: theme.palette.action.hover
          }
        }}
      >
        <Box sx={{ display: 'flex', flexGrow: 1, alignItems: 'center' }}>
          <Avatar
            alt=""
            src={file.path}
            ref={avatarRef}
            variant="rounded"
            sx={{
              m: 0.5,
              width: 32,
              height: 32,
              display: 'flex',
              background: 'transparent'
            }}
          >
            <DefaultIcon />
          </Avatar>
          <Typography
            component="div"
            sx={{ display: 'inline-grid', alignItems: 'center' }}
          >
            <Typography variant="body2" noWrap>
              {file.name}
            </Typography>
            <Typography variant="caption" noWrap>
              <React.Fragment>
                <b>{size}</b> |{' '}
                <b>{file?.extension ? file.extension.toLowerCase() : ''}</b>
              </React.Fragment>
            </Typography>
          </Typography>
        </Box>

        <Typography component="div" sx={{ mr: -0.5, textAlign: 'right' }}>
          <IconButton
            disabled={disabled}
            aria-label={removeFileLabel}
            title={removeFileLabel}
            onClick={(event): void => handleRemoveFile(event, index)}
          >
            <CloseIcon />
          </IconButton>
        </Typography>
      </Box>
    </>
  )
}

export default FileAttachment
