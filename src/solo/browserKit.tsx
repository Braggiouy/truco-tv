import type { ButtonProps, MenuKit } from '../table/button'

const PlainButton = ({ children, onPress, id, selected, disabled }: ButtonProps) => (
  <button
    type="button"
    id={id}
    className="big-button"
    aria-pressed={selected}
    disabled={disabled}
    onClick={onPress}
  >
    {children}
  </button>
)

export const browserKit: MenuKit = { Button: PlainButton, Row: ({ children }) => <div>{children}</div> }
