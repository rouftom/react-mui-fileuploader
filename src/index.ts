import FileUpload from './FileUpload'

export type {
  AddFileHandler,
  ContextProps,
  ExtendedFileProps,
  FileActionProps,
  FileAttachmentProps,
  FileProps,
  FileUploadProps,
  ImageDimensionProps,
  PlaceholderImageDimensionProps,
  RemoveFileHandler
} from './index.types'

export { defaultMessages, formatMessage } from './messages'
export type { FileUploadMessages } from './messages'

export default FileUpload
