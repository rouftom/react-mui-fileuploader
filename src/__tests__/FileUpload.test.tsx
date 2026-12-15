import { afterEach, describe, expect, test } from 'bun:test'

import { cleanup, render, screen } from '@testing-library/react'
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

  test('masque le placeholder quand demandé', () => {
    const { container } = renderUploader({ showPlaceholderImage: false })

    expect(container.querySelector('img')).toBeNull()
  })
})
