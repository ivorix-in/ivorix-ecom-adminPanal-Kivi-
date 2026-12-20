import { useState, type ComponentProps } from 'react';
import { generatePassword } from '@/shared/lib';
import { Button } from './button';
import { TextField } from './field';
import { Icon } from './icon';

type PasswordFieldProps = Omit<
  ComponentProps<typeof TextField>,
  'type' | 'suffix' | 'value' | 'onChange'
> & {
  value: string;
  onChange: (value: string) => void;
  /** Offers to make up a password and to copy it, for one chosen on someone's behalf. */
  canGenerate?: boolean;
};

/** A password box with a show/hide button. */
export function PasswordField({
  value,
  onChange,
  canGenerate = false,
  ...props
}: PasswordFieldProps) {
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);
  const change = (next: string) => {
    setCopied(false);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-2">
      <TextField
        {...props}
        type={shown ? 'text' : 'password'}
        value={value}
        onChange={(event) => {
          change(event.target.value);
        }}
        suffix={
          <button
            type="button"
            aria-label={shown ? 'Hide password' : 'Show password'}
            onClick={() => {
              setShown(!shown);
            }}
            className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-muted"
          >
            <Icon name={shown ? 'eye' : 'eyeOff'} size={18} />
          </button>
        }
      />
      {canGenerate && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="soft"
            size="pill-sm"
            onClick={() => {
              setShown(true);
              change(generatePassword());
            }}
          >
            Generate
          </Button>
          <Button
            type="button"
            variant="surface"
            size="pill-sm"
            disabled={value === ''}
            onClick={() => {
              void navigator.clipboard.writeText(value).then(() => {
                setCopied(true);
              });
            }}
          >
            <Icon name={copied ? 'check' : 'copy'} size={16} />
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      )}
    </div>
  );
}
