/**
 * Textes par défaut du composant, en anglais.
 *
 * Chaque chaîne est surchargeable via la prop `messages` ; les jetons `{count}`,
 * `{max}`, `{name}` et `{extension}` sont remplacés au rendu.
 */
export interface FileUploadMessages {
  /** Titre du panneau, à gauche de l'en-tête. */
  title: string
  /** Texte de la zone de dépôt. */
  header: string
  /** Texte alternatif de l'image de remplacement. */
  imageAlt: string
  /** Libellé du bouton qui ouvre le sélecteur de fichiers. */
  chooseFile: string
  /** Libellé du bouton qui retire tous les fichiers (`{count}` disponible). */
  removeAll: string
  /** Nom accessible du bouton de retrait d'un fichier (`{name}`). */
  removeFile: string
  /** Résumé du nombre de fichiers, au singulier (`{count}`). */
  fileJoined: string
  /** Résumé du nombre de fichiers, au pluriel (`{count}`). */
  filesJoined: string
  /** Erreur remontée quand la sélection est vide. */
  emptyFile: string
  /** Erreur de plafond de fichiers (`{max}`). */
  tooManyFiles: string
  /** Erreur de taille maximale (`{max}` en Mo). */
  fileTooLarge: string
  /** Erreur d'extension refusée (`{extension}`). */
  extensionNotAllowed: string
}

export const defaultMessages: FileUploadMessages = {
  title: 'React Mui file uploader',
  header: 'Drag and drop your document here',
  imageAlt: 'Placeholder image',
  chooseFile: 'Choose a file',
  removeAll: 'Remove all',
  removeFile: 'Remove {name}',
  fileJoined: '{count} file joined',
  filesJoined: '{count} files joined',
  emptyFile: 'No file selected',
  tooManyFiles: 'You cannot attach more than {max} files',
  fileTooLarge: 'The size of files cannot exceed {max}Mb',
  extensionNotAllowed: 'Extension .{extension} has been excluded'
}

const INTERPOLATION = /\{(\w+)\}/g

/**
 * Remplace les jetons `{name}` d'un modèle par leurs valeurs.
 *
 * Un jeton sans valeur reste affiché tel quel : l'appelant voit tout de suite
 * la clé qu'il a oubliée.
 */
export function formatMessage(
  template: string,
  values?: Record<string, string | number>
): string {
  if (!values) return template

  return template.replace(INTERPOLATION, (match, name: string) =>
    name in values ? String(values[name]) : match
  )
}

/** Fusionne les surcharges de l'appelant avec les textes par défaut. */
export function resolveMessages(
  overrides?: Partial<FileUploadMessages>
): FileUploadMessages {
  return { ...defaultMessages, ...(overrides || {}) }
}
