import { afterEach, describe, expect, mock, test } from 'bun:test'

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createTheme, ThemeProvider } from '@mui/material/styles'

import FileUpload from '../index'
import type { ExtendedFileProps } from '../index.types'

afterEach(cleanup)

const theme = createTheme()

const renderUploader = (props = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <FileUpload {...props} />
    </ThemeProvider>
  )

const pdf = {
  name: 'contrat.pdf',
  size: 12_345,
  path: 'data:application/pdf;base64,AAAA',
  type: 'application/pdf',
  extension: 'pdf'
} as ExtendedFileProps

describe('FileUpload (MUI v9)', () => {
  test('affiche le titre, l’entête et le libellé du bouton par défaut', () => {
    renderUploader()

    expect(screen.getByText('React Mui file uploader')).toBeDefined()
    // L'entête est rendu deux fois : une variante desktop (h5), une mobile (h6).
    expect(
      screen.getAllByText('Drag and drop your document here')
    ).toHaveLength(2)
    expect(screen.getByText('Choose a file')).toBeDefined()
  })

  test('accepte des libellés personnalisés', () => {
    renderUploader({ title: 'Pièces jointes', buttonLabel: 'Parcourir' })

    expect(screen.getByText('Pièces jointes')).toBeDefined()
    expect(screen.getByText('Parcourir')).toBeDefined()
  })

  test('liste les fichiers initiaux et expose la suppression globale', () => {
    renderUploader({ defaultFiles: [pdf] })

    expect(screen.getByText('contrat.pdf')).toBeDefined()
    expect(screen.getByText('12.06 Kb')).toBeDefined()
    expect(screen.getByText('Remove all')).toBeDefined()
  })

  /** La zone de dépôt teintée : le `Paper` qui porte l'image d'aide. */
  const dropzone = () =>
    screen
      .getByAltText('Placeholder image')
      .closest('.MuiPaper-root') as HTMLElement

  test('ajoute le fichier déposé sur la zone de dépôt', async () => {
    const onFilesChange = mock((_files: unknown) => {})
    const { container } = renderUploader({ onFilesChange })
    const zone = dropzone()
    const file = new File(['contrat'], 'contrat.pdf', {
      type: 'application/pdf'
    })

    fireEvent.dragEnter(zone, {
      dataTransfer: { files: [file], types: ['Files'] }
    })
    fireEvent.dragOver(zone, {
      dataTransfer: { files: [file], types: ['Files'] }
    })

    fireEvent.drop(zone, {
      dataTransfer: { files: [file], types: ['Files'] }
    })

    // `FileReader.readAsDataURL` répond dans une tâche suivante.
    await act(async () => {
      await Bun.sleep(20)
    })

    expect(screen.getByText('contrat.pdf')).toBeDefined()
    expect(onFilesChange).toHaveBeenCalled()
    expect(container.querySelector('img')).not.toBeNull()
  })

  test('ignore un glisser qui ne contient pas de fichier', async () => {
    const onError = mock((_message: string) => {})
    renderUploader({ onError })
    await act(async () => {
      fireEvent.drop(dropzone(), {
        dataTransfer: { files: [], types: ['text/plain'] }
      })
      await Bun.sleep(0)
    })

    expect(onError).not.toHaveBeenCalled()
    expect(screen.queryByText('Remove all')).toBeNull()
  })

  test('disableDragDrop ignore le dépôt', async () => {
    renderUploader({ disableDragDrop: true })
    const file = new File(['contrat'], 'contrat.pdf', {
      type: 'application/pdf'
    })

    await act(async () => {
      fireEvent.drop(dropzone(), {
        dataTransfer: { files: [file], types: ['Files'] }
      })
      await Bun.sleep(0)
    })

    expect(screen.queryByText('contrat.pdf')).toBeNull()
  })

  test('masque le placeholder quand demandé', () => {
    const { container } = renderUploader({ showPlaceholderImage: false })

    expect(container.querySelector('img')).toBeNull()
  })

  test('liste les pièces jointes en lignes par défaut', () => {
    const { container } = renderUploader({ defaultFiles: [pdf] })

    const rows = container.querySelectorAll('[data-layout="list"]')

    // Le conteneur puis la ligne de la pièce jointe.
    expect(rows).toHaveLength(2)
    expect(rows[1].textContent).toContain('contrat.pdf')
  })

  test('filesLayout=cards range les pièces jointes en cartes', () => {
    const { container } = renderUploader({
      defaultFiles: [pdf],
      filesLayout: 'cards'
    })

    const cards = container.querySelectorAll('[data-layout="cards"]')

    // Le conteneur en grille puis la carte de la pièce jointe.
    expect(cards).toHaveLength(2)
    expect(cards[1].textContent).toContain('contrat.pdf')
  })
})
