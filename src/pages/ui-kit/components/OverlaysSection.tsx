import { useState } from 'react';
import {
  Accordion,
  Alert,
  Button,
  CountBadge,
  Dialog,
  Drawer,
  Icon,
  Menu,
  ProgressBar,
  Spinner,
  TextField,
  ToastStack,
  Tooltip,
  type ToastMessage,
} from '@/shared/core-components';
import { Block } from './Block';

const messages = ['Order #1084 packed', 'Price updated', 'Category shown in store'];

const questions = [
  {
    title: 'When is a product low on stock?',
    body: 'When it has less than 7 days of stock left at its current rate of sale.',
  },
  {
    title: 'Can each variant have its own price?',
    body: 'Yes. Turn on separate pricing in the category, then set a price for each variant.',
  },
  {
    title: 'What happens when I hide a category?',
    body: 'Its products leave the storefront. Nothing is deleted, and you can show it again.',
  },
];

export function OverlaysSection() {
  const [open, setOpen] = useState<'dialog' | 'drawer' | 'wide-drawer'>();
  const [toasts, setToasts] = useState<ToastMessage[]>([{ id: 0, text: 'Linen shirt saved' }]);
  const [count, setCount] = useState(1);

  const close = () => {
    setOpen(undefined);
  };
  const notify = (text: string) => {
    setToasts((list) => [...list, { id: count, text }].slice(-3));
    setCount(count + 1);
  };

  return (
    <>
      <Block title="Dialog and side panel" className="flex-[1_1_380px]">
        <div className="flex flex-wrap gap-3">
          <Button
            variant="brand"
            size="pill"
            onClick={() => {
              setOpen('dialog');
            }}
          >
            Open dialog
          </Button>
          <Button
            variant="surface"
            size="pill"
            onClick={() => {
              setOpen('drawer');
            }}
          >
            Open side panel
          </Button>
          <Button
            variant="surface"
            size="pill"
            onClick={() => {
              setOpen('wide-drawer');
            }}
          >
            Open wide panel
          </Button>
        </div>
        {open === 'dialog' && (
          <Dialog
            title="Delete Linen shirt?"
            icon="trash"
            onClose={close}
            actions={
              <>
                <Button variant="surface" size="pill" onClick={close}>
                  Keep product
                </Button>
                <Button variant="danger" size="pill" onClick={close}>
                  Delete
                </Button>
              </>
            }
          >
            This removes the product, its 4 variants and its photos. You can&apos;t undo this.
          </Dialog>
        )}
        {open === 'drawer' && (
          <Drawer
            title="Update stock"
            onClose={close}
            actions={
              <>
                <Button variant="surface" size="pill" onClick={close}>
                  Cancel
                </Button>
                <Button variant="brand" size="pill" onClick={close}>
                  Save
                </Button>
              </>
            }
          >
            <div>
              <div className="font-semibold">Linen shirt</div>
              <div className="text-[13px] text-muted-foreground">Blue, M, 62 left</div>
            </div>
            <TextField label="Units received" inputMode="numeric" placeholder="60" />
          </Drawer>
        )}
        {open === 'wide-drawer' && (
          <Drawer
            title="Add brand"
            size="wide"
            onClose={close}
            actions={
              <>
                <Button variant="surface" size="pill" onClick={close}>
                  Cancel
                </Button>
                <Button variant="brand" size="pill" onClick={close}>
                  Save brand
                </Button>
              </>
            }
          >
            <TextField label="Brand name" placeholder="Acme Sports" />
            <TextField label="Website" placeholder="https://acme.example.com" />
            <p className="text-[13px] text-muted-foreground">
              The wide panel is for forms with many fields. Its content scrolls; the title and the
              buttons stay in view.
            </p>
          </Drawer>
        )}
      </Block>

      <Block title="Menus" className="flex-[1_1_380px]">
        <div className="flex flex-wrap gap-3">
          <Menu
            label="Actions"
            items={[
              {
                label: 'Edit product',
                icon: 'pencil',
                onSelect: () => {
                  notify('Editing product');
                },
              },
              {
                label: 'Duplicate',
                icon: 'copy',
                onSelect: () => {
                  notify('Product duplicated');
                },
              },
              {
                label: 'Delete',
                icon: 'trash',
                danger: true,
                onSelect: () => {
                  setOpen('dialog');
                },
              },
            ]}
          />
          <Menu
            iconOnly
            align="end"
            label="Row actions"
            items={[
              {
                label: 'View details',
                icon: 'info',
                onSelect: () => {
                  notify('Details opened');
                },
              },
              {
                label: 'Edit',
                icon: 'pencil',
                onSelect: () => {
                  notify('Editing');
                },
              },
              {
                label: 'Delete',
                icon: 'trash',
                danger: true,
                onSelect: () => {
                  setOpen('dialog');
                },
              },
            ]}
          />
          <Menu
            label="Account"
            items={[
              {
                label: 'Your account',
                icon: 'user',
                onSelect: () => {
                  notify('Account opened');
                },
              },
              {
                label: 'Notifications',
                icon: 'bell',
                trailing: <CountBadge>3</CountBadge>,
                onSelect: () => {
                  notify('Notifications opened');
                },
              },
              {
                label: 'Sign out',
                icon: 'logout',
                onSelect: () => {
                  notify('This is only a demo');
                },
              },
            ]}
          />
        </div>
      </Block>

      <Block title="Tooltip" className="flex-[1_1_250px]">
        <div className="flex justify-center pt-8">
          <Tooltip text="Days until stock runs out">
            <Button variant="surface" size="round" aria-label="About stock cover">
              <Icon name="info" />
            </Button>
          </Tooltip>
        </div>
      </Block>

      <Block title="Progress and loading" className="flex-[1_1_300px]">
        <ProgressBar label="Importing products" value={64} />
        <div className="flex items-center gap-3">
          <Spinner className="size-6 text-primary" />
          <span>Loading orders</span>
        </div>
      </Block>

      <Block title="Alerts" className="flex-[1_1_450px]">
        <div className="flex flex-col gap-2.5">
          <Alert tone="info" title="Prices include GST">
            Buyers see the final amount at checkout.
          </Alert>
          <Alert tone="success" title="Store is live">
            Your last changes are now on the storefront.
          </Alert>
          <Alert tone="warning" title="4 products run out this week">
            Reorder them to keep selling.
          </Alert>
          <Alert tone="danger" title="Payment failed for #1080">
            Ask the customer to try another method.
          </Alert>
        </div>
      </Block>

      <Block title="Pop-up messages" className="flex-[1_1_450px]">
        <ToastStack
          messages={toasts}
          onDismiss={(id) => {
            setToasts((list) => list.filter((toast) => toast.id !== id));
          }}
        />
        <div>
          <Button
            variant="soft"
            size="pill"
            onClick={() => {
              notify(messages[count % messages.length] ?? 'Saved');
            }}
          >
            Show a message
          </Button>
        </div>
      </Block>

      <Block title="Expandable list">
        <Accordion items={questions} />
      </Block>
    </>
  );
}
