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
import { alpha, useTheme, styled } from '@mui/material/styles'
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
import { formatMessage, resolveMessages } from './messages'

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
 * @name isFileDrag
 * @description Un dépôt de fichiers (et non de texte ou d'un lien).
 * @param event
 * @returns boolean
 */
const isFileDrag = (event: React.DragEvent<HTMLElement>): boolean => {
  const types = event.dataTransfer?.types

  // Certains navigateurs n'exposent pas `types` : on ne bloque pas.
  return !types || types.length === 0 || Array.from(types).includes('Files')
}

/**
 * @name FileUpload
 * @description Upload file component wrapper
 * @param props FileUploadProps
 * @returns React.Component
 */
function FileUpload(props: FileUploadProps) {
  const {
    title,
    header,
    onError,
    disabled,
    imageSrc,
    getBase64 = false,
    imageSrcAlt,
    multiFile = true,
    buttonLabel,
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
    messages,
    filesContainerHeight,
    maxFilesContainerHeight = 300,
    filesLayout = 'list',
    placeholderImageDimension,
    PlaceholderImageDimension
  } = props

  const theme = useTheme()

  // Textes anglais par défaut, surchargeables par `messages` ; les props
  // historiques (`title`, `header`, `buttonLabel`...) gardent la priorité.
  const text = resolveMessages(messages)
  const panelTitle = title ?? text.title
  const dropHeader = header ?? text.header
  const placeholderAlt = imageSrcAlt ?? text.imageAlt
  const chooseLabel = buttonLabel ?? text.chooseFile
  const removeAllLabel = buttonRemoveLabel ?? text.removeAll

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
      onError(text.emptyFile)
      return false
    }

    if (maxUploadFiles && maxUploadFiles - files.length <= 0) {
      const errorMessage = formatMessage(text.tooManyFiles, {
        max: maxUploadFiles
      })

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
                errorSizeMessage ??
                formatMessage(text.fileTooLarge, { max: maxFileSize })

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
              const errorMessage = formatMessage(text.extensionNotAllowed, {
                extension
              })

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
          ;(event.target as HTMLInputElement).value = ''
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

  const isDragDropEnabled = !disabled && !disableDragDrop

  /**
   * Compte les `dragenter`/`dragleave` en cours.
   *
   * Ces évènements se déclenchent aussi sur les enfants de la zone (image,
   * bouton, textes) : un simple booléen ferait clignoter le surlignage dès que
   * le curseur passe d'un enfant à l'autre. Le compteur ne retombe à zéro
   * qu'à la sortie réelle de la zone.
   */
  const dragDepth = useRef(0)

  /**
   * @name handleDragEnter
   * @description
   * @returns void
   */
  const handleDragEnter = useCallback(
    (event: React.DragEvent<HTMLElement>) => {
      if (!isDragDropEnabled || !isFileDrag(event)) {
        return
      }

      event.preventDefault()
      dragDepth.current += 1
      setAnimate(true)
    },
    [isDragDropEnabled]
  )

  /**
   * @name handleDragOver
   * @description Autorise le dépôt et affiche le curseur « copier ».
   * @returns void
   */
  const handleDragOver = useCallback(
    (event: React.DragEvent<HTMLElement>): void => {
      if (!isDragDropEnabled || !isFileDrag(event)) {
        return
      }

      event.stopPropagation()
      event.preventDefault()

      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'copy'
      }
    },
    [isDragDropEnabled]
  )

  /**
   * @name handleDragLeave
   * @description
   * @returns void
   */
  const handleDragLeave = useCallback((): void => {
    if (!isDragDropEnabled) {
      return
    }

    dragDepth.current = Math.max(0, dragDepth.current - 1)

    if (dragDepth.current === 0) {
      setAnimate(false)
    }
  }, [isDragDropEnabled])

  /**
   * @name handleDragEnd
   * @description Le glisser est abandonné (Échap, dépôt hors zone).
   * @returns void
   */
  const handleDragEnd = useCallback((): void => {
    dragDepth.current = 0
    setAnimate(false)
  }, [])

  /**
   * @name handleDrop
   * @description
   * @returns void
   */
  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLElement>): void => {
      event.stopPropagation()
      event.preventDefault()

      dragDepth.current = 0
      setAnimate(false)

      if (!isDragDropEnabled) {
        return
      }

      const droppedFiles = event.dataTransfer?.files

      // Un glisser de texte ou de lien n'a pas de fichier : rien à ajouter.
      if (!droppedFiles || droppedFiles.length === 0) {
        return
      }

      setAction({
        event,
        files: droppedFiles
      })
    },
    [isDragDropEnabled]
  )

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
    if (
      inputRef.current &&
      onContextReady &&
      typeof onContextReady === 'function'
    ) {
      onContextReady(getContext())
    }
    // eslint-disable-next-line
  }, [inputRef.current])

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

  // Fond doux teinté par la couleur primaire du thème : la zone de dépôt se
  // distingue du papier de la carte en clair comme en sombre, sans le contraste
  // dur d'un aplat ni de bordure. Le survol renforce légèrement la teinte.
  const isDark = theme.palette.mode === 'dark'
  const tint = animate ? (isDark ? 0.24 : 0.12) : isDark ? 0.08 : 0.045
  const background = alpha(theme.palette.primary.main, tint)

  return (
    <Paper
      sx={{ p: 1 }}
      elevation={0}
      variant="outlined"
      {...containerCompatibilityProps}
    >
      <Typography
        gutterBottom
        component="div"
        sx={{ display: 'flex', color: 'text.secondary' }}
      >
        <Box sx={{ flexGrow: 1, fontSize: 12 }}>{panelTitle}</Box>

        {files?.length > 0 && (
          <Box sx={{ fontSize: 12 }}>
            {formatMessage(
              files.length > 1 ? text.filesJoined : text.fileJoined,
              {
                count: `${files.length}${
                  maxUploadFiles > 0 ? `/${maxUploadFiles}` : ''
                }`
              }
            )}
          </Box>
        )}
      </Typography>

      <Paper
        elevation={0}
        sx={{
          p: 1,
          transition: 'background-color 200ms ease',
          background
        }}
        {...bannerCompatibilityProps}
        // Zone de dépôt : les handlers vivent ici, pas sur le conteneur, pour
        // que le glisser ne déclenche rien au-dessus de la liste des fichiers.
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDragEnd={handleDragEnd}
        onDrop={handleDrop}
      >
        {showPlaceholderImage && (
          <Stack direction="column" sx={{ textAlign: 'center' }}>
            <Box sx={{ textAlign: 'center' }}>
              <img
                alt={placeholderAlt}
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
                <b>{dropHeader}</b>
              </Typography>
              <Typography
                variant="h6"
                sx={{ display: { xs: 'block', sm: 'none' } }}
              >
                <b>{dropHeader}</b>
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
                  {chooseLabel}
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
        <Alert severity="error" sx={{ mt: 1 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {files?.length > 0 && (
        <React.Fragment>
          <StyledContainer
            data-layout={filesLayout}
            sx={{
              overflowY: 'auto',
              mt: 2,
              mr: -1,
              pr: 1,
              height: filesContainerHeight,
              maxHeight: maxFilesContainerHeight,
              ...(filesLayout === 'cards'
                ? {
                    display: 'grid',
                    gap: 1,
                    gridTemplateColumns: {
                      xs: 'minmax(0, 1fr)',
                      sm: 'repeat(2, minmax(0, 1fr))',
                      md: 'repeat(3, minmax(0, 1fr))'
                    },
                    alignContent: 'start'
                  }
                : {})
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
                  layout={filesLayout}
                  disabled={disabled}
                  removeFileLabel={formatMessage(text.removeFile, {
                    name: file.name
                  })}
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
              {removeAllLabel}
            </Button>
          </Typography>
        </React.Fragment>
      )}
    </Paper>
  )
}

export default FileUpload
