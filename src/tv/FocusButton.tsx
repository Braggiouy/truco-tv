import { useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  onPress: () => void
  focusKey?: string
  selected?: boolean
  disabled?: boolean
}

/** A button for the remote, that also works with a mouse. */
export function FocusButton({ children, onPress, focusKey, selected, disabled = false }: Props) {
  const press = () => !disabled && onPress()
  const { ref, focused } = useFocusable<object, HTMLButtonElement>({ focusKey, onEnterPress: press })
  return (
    <button
      ref={ref}
      className={focused ? 'focused' : ''}
      aria-pressed={selected}
      aria-disabled={disabled}
      tabIndex={-1}
      // Native focus would make Enter press the button twice.
      onMouseDown={(event) => event.preventDefault()}
      onClick={press}
    >
      {children}
    </button>
  )
}
