import type { ComponentType, ReactNode } from 'react'

export interface ButtonProps {
  children: ReactNode
  onPress: () => void
  id?: string
  selected?: boolean
  disabled?: boolean
  /** On the TV, takes the focus when it appears or as soon as it stops being disabled. */
  autoFocus?: boolean
}

export interface RowProps {
  children: ReactNode
  /** The id of the button that gets the focus when entering the row. */
  selectedId: string
}

/** The menu pieces that differ between the TV, driven by the remote, and the browser. */
export interface MenuKit {
  Button: ComponentType<ButtonProps>
  Row: ComponentType<RowProps>
}
