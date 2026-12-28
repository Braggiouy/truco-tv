import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect } from 'react'
import type { ButtonProps, MenuKit, RowProps } from '../table/button'

/** A button for the remote, that also works with a mouse. */
export function FocusButton({ children, onPress, id, selected, disabled = false, autoFocus = false }: ButtonProps) {
  const { ref, focused, focusSelf } = useFocusable<object, HTMLButtonElement>({
    focusKey: id,
    focusable: !disabled,
    onEnterPress: onPress,
  })

  useEffect(() => {
    if (autoFocus && !disabled) focusSelf()
  }, [disabled])

  return (
    <button
      ref={ref}
      className={focused ? 'big-button focused' : 'big-button'}
      aria-pressed={selected}
      disabled={disabled}
      tabIndex={-1}
      // Native focus would make Enter press the button twice.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onPress}
    >
      {children}
    </button>
  )
}

function FocusRow({ children, selectedId }: RowProps) {
  const { ref, focusKey } = useFocusable<object, HTMLDivElement>({
    preferredChildFocusKey: selectedId,
    saveLastFocusedChild: false,
  })
  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref}>{children}</div>
    </FocusContext.Provider>
  )
}

export const remoteKit: MenuKit = { Button: FocusButton, Row: FocusRow }
