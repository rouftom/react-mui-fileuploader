import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  ChangeEvent,
  MouseEvent
} from 'react'
import {
  Button,
  Alert,
  Paper,
  Box,
  Typography,
  useMediaQuery,
  Stack
} from '@mui/material'
import { useTheme, styled } from '@mui/material/styles'
import {
  AddFileHandler,
  ContextProps,
  ExtendedFileProps,
  FileActionProps,
  FileUploadProps,
  ImageDimensionProps,
  PlaceholderImageDimensionProps,
  RemoveFileHandler
} from './index.types'
import FileAttachment from './FileAttachment'
import { placeholderImage } from './generated/placeholder'

const StyledContainer = styled('div')(() => ({
  '&::-webkit-scrollbar': {
    width: 7,
    height: 6
  },
  '&::-webkit-scrollbar-track': {
    WebkitBoxShadow: 'inset 0 0 6px rgb(125, 161, 196, 0.5)'
  },
  '&::-webkit-scrollbar-thumb': {
    WebkitBorderRadius: 4,
    borderRadius: 4,
    background: 'rgba(0, 172, 193, .5)',
    WebkitBoxShadow: 'inset 0 0 6px rgba(25, 118, 210, .5)'
  },
  '&::-webkit-scrollbar-thumb:window-inactive': {
    background: 'rgba(125, 161, 196, 0.5)'
  }
}))

const oneMega = 1024 * 1024

/**
 * @name FileUpload
 * @description Upload file component wrapper
 * @param props FileUploadProps
 * @returns React.Component
 */
function FileUpload(props: FileUploadProps) {
  const {
    title = 'React Mui file uploader',
    header = 'Drag and drop your document here',
    onError,
    disabled,
    imageSrc,
    getBase64 = false,
    imageSrcAlt = 'Placeholder image',
    multiFile = true,
    buttonLabel = 'Choose a file',
    maxFileSize = 0,
    bannerProps,
    BannerProps,
    acceptedType = '*/*',
    defaultFiles = [],
    onFilesChange,
    disableDragDrop,
    maxUploadFiles = 0,
    containerProps,
    ContainerProps,
    onContextReady,
    showPlaceholderImage = true,
    errorSizeMessage,
    allowedExtensions = [],
    buttonRemoveLabel,
    filesContainerHeight,
    maxFilesContainerHeight = 300,
    placeholderImageDimension,
    PlaceholderImageDimension
  } = props

  const theme = useTheme()

  // Compatibilité : les props dépréciées sont fusionnées dans les nouvelles.
  const bannerCompatibilityProps = { ...bannerProps, ...BannerProps }
  const containerCompatibilityProps = { ...containerProps, ...ContainerProps }
  const { lg, md, sm, xs }: PlaceholderImageDimensionProps = {
    ...placeholderImageDimension,
    ...PlaceholderImageDimension
  }

  const [error, setError] = useState<string | null>()
  const [action, setAction] = useState<FileActionProps | null>()
  const [animate, setAnimate] = useState<boolean>()
  const [files, setFiles] = useState<ExtendedFileProps[]>([])
  const [originalFiles, setOriginalFiles] = useState<ExtendedFileProps[]>([])

  const inputRef = useRef<HTMLInputElement | null>(null)
  const buttonDeleteRef = useRef<HTMLButtonElement | null>(null)
  const filesCardRef = useRef<HTMLDivElement | null>(null)

  const isXsUp = useMediaQuery(theme.breakpoints.up('xs'))
  const isSmUp = useMediaQuery(theme.breakpoints.up('sm'))
  const isMdUp = useMediaQuery(theme.breakpoints.up('md'))
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg'))

  let imageDimension: ImageDimensionProps = { width: 128, height: 128 }

  if (isLgUp && lg) {
    imageDimension = lg
  } else if (isMdUp && md) {
    imageDimension = md
  } else if (isSmUp && sm) {
    imageDimension = sm
  } else if (isXsUp && xs) {
    imageDimension = xs
  }

  /**
   * @name addFile
   * @description
   * @param event
   * @param filesTab
   * @returns void
   */
  const addFile: AddFileHandler = (event, filesTab) => {
    setAnimate(false)
    setError(null)

    const selectedFiles =
      filesTab || (event.target as HTMLInputElement | null)?.files

    if ((!selectedFiles || selectedFiles.length === 0) && onError) {
      onError('Empty file input')
      return false
    }

    if (maxUploadFiles && maxUploadFiles - files.length <= 0) {
      const errorMessage = `You cannot attach more than ${maxUploadFiles} files`

      setError(errorMessage)
      onError?.(errorMessage)
      return false
    }

    if (window.File && window.FileReader && window.FileList && window.Blob) {
      try {
        for (let i = 0; i < (selectedFiles?.length ?? 0); i++) {
          // `filesTab` vient soit d'un FileList (input, drop), soit de fichiers
          // déjà convertis (path en data URI) : seul le premier cas est relu ici.
          const file = selectedFiles![i] as File
          const reader = new FileReader()
          const extension = file.type.split('/')[1]

          if (maxFileSize && maxFileSize > 0) {
            if (file.size > 1024 * 1024 * maxFileSize) {
              const message =
                errorSizeMessage || `The size of files cannot exceed ${maxFileSize}Mb`

              setError(message)
              onError?.(message)

              continue
            }
          }

          if (allowedExtensions && allowedExtensions.length > 0) {
            const isAllowed =
              allowedExtensions.findIndex(
                (ext: string) => ext.toLowerCase() === extension?.toLowerCase()
              ) !== -1

            if (!isAllowed) {
              const errorMessage = `Extension .${extension} has been excluded`

              setError(errorMessage)
              onError?.(errorMessage)

              continue
            }
          }

          if (!getBase64) {
            originalFiles.push(file as unknown as ExtendedFileProps)
            setOriginalFiles(originalFiles)
          }

          reader.addEventListener(
            'load',
            function (this: FileReader) {
              files.push({
                name: file.name,
                size: file.size,
                path: this.result as string,
                type: file.type,
                contentType: file.type,
                lastModified: file.lastModified,
                extension: extension?.toLowerCase()
              })

              setFiles([...files])
            },
            false
          )

          reader.readAsDataURL(file)
        }

        if (event.target) {
          (event.target as HTMLInputElement).value = ''

        }

        return true
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
        return false
      }
    }

    return false
  }

  /**
   * @name removeFile
   * @description
   * @param event
   * @param index
   * @returns void | le fichier supprimé
   */
  const removeFile: RemoveFileHandler = (_event, index) => {
    setError(null)

    if (inputRef.current) {
      inputRef.current.value = ''
    }

    if (typeof index !== 'number') {
      setFiles([])
      setOriginalFiles([])
      return
    }

    if (index < 0 || index > files.length - 1) {
      return console.error("item's index not found...")
    }

    const deletedFile = { ...files[index] }

    files?.splice(index, 1)
    originalFiles?.splice(index, 1)

    setFiles([...files])
    setOriginalFiles([...originalFiles])

    return deletedFile
  }

  /**
   * @name handleDragEnter
   * @description
   * @returns void
   */
  const handleDragEnter = useCallback(
    (event: React.DragEvent<HTMLElement>) => {
      event.preventDefault()
      if (!disableDragDrop) {
        setAnimate(true)
      }
    },
    [disableDragDrop]
  )

  /**
   * @name handleDragOver
   * @description
   * @returns void
   */
  const handleDragOver = useCallback(
    (event: React.DragEvent<HTMLElement>): void => {
      event.stopPropagation()
      event.preventDefault()
    },
    []
  )

  /**
   * @name handleDrop
   * @description
   * @returns void
   */
  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLElement>): void => {
      event.stopPropagation()
      event.preventDefault()

      if (!disableDragDrop) {
        setAnimate(false)

        setAction({
          event,
          files: event.dataTransfer?.files
        })
      }
    },
    [disableDragDrop]
  )

  /**
   * @name handleDragLeave
   * @description
   * @returns void
   */
  const handleDragLeave = useCallback((): void => {
    if (!disableDragDrop) {
      setAnimate(false)
    }
  }, [disableDragDrop])

  /**
   * @name getContext
   * @description
   * @returns contexte exposé à l'appelant
   */
  const getContext = (): ContextProps => ({
    addFile,
    removeFile,
    input: inputRef.current,
    files: getBase64 ? files : originalFiles
  })

  useEffect(() => {
    if (inputRef.current && onContextReady && typeof onContextReady === 'function') {
      onContextReady(getContext())
    }
    // eslint-disable-next-line
  }, [inputRef.current])

  useEffect(() => {
    const dragDiv = filesCardRef.current

    if (dragDiv && !dragDiv.ondrop && !disabled && !disableDragDrop) {
      dragDiv.ondrop = handleDrop as unknown as typeof dragDiv.ondrop
      dragDiv.ondragend = handleDragLeave as unknown as typeof dragDiv.ondragend
      dragDiv.ondragover = handleDragOver as unknown as typeof dragDiv.ondragover
      dragDiv.ondragenter = handleDragEnter as unknown as typeof dragDiv.ondragenter
    }
    // eslint-disable-next-line
  }, [filesCardRef.current])

  useEffect(() => {
    if (
      defaultFiles &&
      defaultFiles.length > 0 &&
      files.length !== defaultFiles.length
    ) {
      setFiles(defaultFiles)
    }
    // eslint-disable-next-line
  }, [defaultFiles])

  useEffect(() => {
    if (action?.event && action?.files) {
      addFile(action.event, action.files)
      setAction(null)
    }

    if (onFilesChange) {
      onFilesChange(getBase64 ? files : originalFiles)

      if (onContextReady) {
        onContextReady(getContext())
      }
    }
    // eslint-disable-next-line
  }, [files, action])

  const background: string = animate
    ? theme.palette.background.paper
    : theme.palette.background.default

  return (
    <Paper
      sx={{ p: 1 }}
      elevation={0}
      ref={filesCardRef}
      variant="outlined"
      {...containerCompatibilityProps}
    >
      <Typography
        gutterBottom
        component="div"
        sx={{ display: 'flex', color: 'text.secondary' }}
      >
        <Box sx={{ flexGrow: 1, fontSize: 12 }}>{title}</Box>

        {files?.length > 0 && (
          <Box sx={{ fontSize: 12 }}>
            {files.length}
            {maxUploadFiles > 0 && `/${maxUploadFiles}`} file
            {files?.length > 1 && 's'} joined
          </Box>
        )}
      </Typography>

      <Paper
        elevation={0}
        sx={{
          p: 1,
          transition: 500,
          borderWidth: 2,
          borderStyle: 'dashed',
          background
        }}
        {...bannerCompatibilityProps}
      >
        {showPlaceholderImage && (
          <Stack direction="column" sx={{ textAlign: 'center' }}>
            <Box sx={{ textAlign: 'center' }}>
              <img
                alt={imageSrcAlt}
                src={imageSrc || placeholderImage}
                width={imageDimension.width}
                height={imageDimension.height}
              />
            </Box>
            <Box>
              <Typography
                variant="h5"
                sx={{ display: { xs: 'none', sm: 'block' } }}
              >
                <b>{header}</b>
              </Typography>
              <Typography
                variant="h6"
                sx={{ display: { xs: 'block', sm: 'none' } }}
              >
                <b>{header}</b>
              </Typography>
              <Typography variant="caption">
                {/*leftLabel*/}
                <Button
                  size="small"
                  color="primary"
                  variant="text"
                  disabled={disabled}
                  onClick={(): void => inputRef.current?.click()}
                  sx={{ m: 0.5 }}
                >
                  {buttonLabel}
                </Button>
                {/*rightLabel*/}
              </Typography>
              <input
                type="file"
                ref={inputRef}
                multiple={multiFile}
                accept={acceptedType}
                style={{ display: 'none' }}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  addFile(event)
                }
              />
            </Box>
          </Stack>
        )}
      </Paper>

      {error && (
        <Alert
          severity="error"
          sx={{ mt: 1 }}
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}

      {files?.length > 0 && (
        <React.Fragment>
          <StyledContainer
            sx={{
              overflowY: 'auto',
              mt: 2,
              mr: -1,
              pr: 1,
              height: filesContainerHeight,
              maxHeight: maxFilesContainerHeight
            }}
          >
            {files?.map((file, index) => {
              let size: string = (file.size / 1024).toFixed(2) + ' Kb'

              if (file.size > oneMega) {
                size = (file.size / oneMega).toFixed(2) + ' Mb'
              }

              return (
                <FileAttachment
                  file={file}
                  size={size}
                  index={index}
                  disabled={disabled}
                  key={`upload-file--${index}`}
                  handleRemoveFile={(
                    event: MouseEvent<HTMLButtonElement>,
                    fileIndex: number
                  ) => removeFile(event, fileIndex)}
                />
              )
            })}
          </StyledContainer>

          <Typography component="div" align="right" sx={{ mt: 1 }}>
            <Button
              size="small"
              disabled={disabled}
              onClick={() => removeFile()}
              ref={buttonDeleteRef}
            >
              {buttonRemoveLabel || 'Remove all'}
            </Button>
          </Typography>
        </React.Fragment>
      )}
    </Paper>
  )
}

export default FileUpload
