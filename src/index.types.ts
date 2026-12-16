import type { ChangeEvent, DragEvent, MouseEvent } from 'react'
import type { PaperProps } from '@mui/material'

export interface FileAttachmentProps {
  /** taille formatée de la pièce jointe (ex. `12.34 Kb`) */
  size: string
  /** `list` (défaut) ou `cards` : cartes sur des colonnes responsives. */
  layout?: 'list' | 'cards'
  /** fichier affiché */
  file: FileProps
  /** index de la pièce jointe dans la liste */
  index: number
  /** désactive le bouton de suppression */
  disabled?: boolean
  /** callback du bouton de suppression */
  handleRemoveFile: (
    event: MouseEvent<HTMLButtonElement>,
    index: number
  ) => void
}

export type AddFileHandler = (
  event: ChangeEvent<HTMLInputElement> | DragEvent<HTMLElement> | Event,
  filesTab?: FileList | ExtendedFileProps[] | null
) => boolean

export type RemoveFileHandler = (
  event?: MouseEvent<HTMLButtonElement>,
  index?: number
) => ExtendedFileProps | void

export interface ContextProps {
  addFile: AddFileHandler
  removeFile: RemoveFileHandler
  input: HTMLInputElement | null
  files: ExtendedFileProps[]
}

export interface FileProps {
  name: string
  size: number
  path: string
  type: string
  lastModified?: number
  lastModifiedDate?: Date
  extension: string | undefined
  webkitRelativePath?: string
}

export interface FileActionProps {
  event: ChangeEvent<HTMLInputElement> | DragEvent<HTMLElement> | Event
  files: FileList | null | undefined
}

export interface ExtendedFileProps extends FileProps {
  contentType?: string
}

export interface ImageDimensionProps {
  width: number
  height: number
}

export interface PlaceholderImageDimensionProps {
  lg?: ImageDimensionProps
  md?: ImageDimensionProps
  sm?: ImageDimensionProps
  xs?: ImageDimensionProps
}

export interface FileUploadProps extends Omit<PaperProps, 'onError'> {
  title?: string
  header?: string
  onError?: (error: string) => void
  disabled?: boolean
  disableDragDrop?: boolean
  imageSrc?: string
  getBase64?: boolean
  multiFile?: boolean
  leftLabel?: string
  rightLabel?: string
  imageSrcAlt?: string
  buttonLabel?: string
  acceptedType?: string
  maxFileSize?: number
  /**
   * @deprecated Depuis 0.3.0, utiliser `BannerProps`.
   */
  bannerProps?: PaperProps
  BannerProps?: PaperProps
  defaultFiles?: ExtendedFileProps[]
  onFilesChange?: (files: ExtendedFileProps[]) => void
  onContextReady?: (context: ContextProps) => void
  maxUploadFiles?: number
  /**
   * @deprecated Depuis 0.3.0, utiliser `ContainerProps`.
   */
  containerProps?: PaperProps
  ContainerProps?: PaperProps
  errorSizeMessage?: string
  allowedExtensions?: string[]
  buttonRemoveLabel?: string
  filesContainerHeight?: number
  maxFilesContainerHeight?: number
  /**
   * Disposition des pièces jointes : `list` (défaut) en lignes, ou `cards` en
   * cartes sur une, deux ou trois colonnes selon la largeur.
   */
  filesLayout?: 'list' | 'cards'
  showPlaceholderImage?: boolean
  PlaceholderImageDimension?: PlaceholderImageDimensionProps
  /**
   * @deprecated Depuis 0.3.0, utiliser `PlaceholderImageDimension`.
   */
  placeholderImageDimension?: PlaceholderImageDimensionProps
  /** @deprecated sans effet */
  LabelsGridProps?: object
  /** @deprecated sans effet */
  PlaceholderGridProps?: object
}
