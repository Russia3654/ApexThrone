import { ButtonType, ButtonVariant } from '../../../types/ui';
import { BASE, SMALL, VARIANTS } from '../../../utils/buttonStyles';

type ButtonProps = {
  type?: ButtonType;
  children: string;
  variant?: ButtonVariant;
  disabled?: boolean;
  onClick?: () => void;
  label?: string;
  fullWidth?: boolean;
  small?: boolean;
};
const Button = ({
  type = 'button',
  children,
  variant = 'primary',
  onClick,
  disabled,
  label,
  fullWidth,
  small,
}: ButtonProps) => {
  return (
    <button
      type={type}
      className={[
        BASE,
        VARIANTS[variant],
        'disabled:opacity-60',
        fullWidth && 'w-full',
        small && SMALL,
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
    >
      {children}
    </button>
  );
};

export default Button;
